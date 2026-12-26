import * as T from "three";

// Values are display-space sky colours, like the original unlit background.
// Changing the travel coordinate also reverses the entire lighting transition.
const regions = [
	// cool emission, warm emission, band tilt, altitude, brightness, starlight, sun
	[0x244f90, 0xad6341, 0.39, 0.085, 1, 0.78, 1],
	[0x426997, 0xbfa991, -0.27, 0.24, 0.38, 0.65, 0.45],
	[0x902331, 0xf38437, -0.68, 0.05, 1.28, 0.62, 0.65],
	[0x672111, 0xef9b42, -0.12, -0.2, 0.29, 0.23, 0.18],
	[0x15459b, 0x41ccde, 0.66, 0.12, 1.05, 0.73, 0.4],
	[0x493caa, 0xd991db, 0.95, -0.06, 1.13, 0.97, 0.55],
	[0x123767, 0x58609d, 0.22, -0.28, 0.38, 0.48, 0.05],
].map(([cool, warm, tilt, height, brightness, stars, sun]) => ({
	cool: new T.Color(cool).convertLinearToSRGB(),
	warm: new T.Color(warm).convertLinearToSRGB(),
	tilt,
	height,
	brightness,
	stars,
	sun,
}));

const cloudShader = `
 uniform sampler2D tile; uniform float exposure;
 float clouds(vec2 p){
 float f=0.,weight=.52;
 for(int i=0;i<6;i++){
 f+=weight*texture2D(tile,p).r;
 p=mat2(1.66,-1.25,1.25,1.66)*p+.17;
 weight*=.54;
 }
 return f;
 }`;

export function galaxy(random: () => number) {
	const pixels = Uint8Array.from({ length: 256 * 256 }, () => random() * 256);
	const noise = new T.DataTexture(pixels, 256, 256, T.RedFormat);
	noise.wrapS = noise.wrapT = T.RepeatWrapping;
	noise.magFilter = T.LinearFilter;
	noise.minFilter = T.LinearMipmapLinearFilter;
	noise.generateMipmaps = true;
	noise.needsUpdate = true;
	const uniforms = {
		exposure: { value: 1 },
		tile: { value: noise },
		cool: { value: new T.Color() },
		warm: { value: new T.Color() },
		band: { value: new T.Vector3() },
		offset: { value: new T.Vector2() },
		voyager: { value: new T.Vector3() },
	};
	const sky = new T.Mesh(
		new T.SphereGeometry(206, 64, 32),
		new T.ShaderMaterial({
			side: T.BackSide,
			depthWrite: false,
			uniforms,
			vertexShader: `varying vec3 direction;
 void main(){direction=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
			fragmentShader:
				cloudShader +
				`
 varying vec3 direction;
 uniform vec3 cool,warm,band;
 uniform vec2 offset;
 uniform vec3 voyager;
 float beacon(vec2 delta){
 float r=length(delta);
 float pixel=max(.0008,fwidth(delta.x));
 return 1.-smoothstep(.0,1.65*pixel,r)+.32*exp(-r*168.)+.095*exp(-r*31.);
 }
 void main(){
 vec3 n=normalize(direction);
 vec2 p=vec2(n.x+.37*n.z,n.y-band.x*n.x+band.y*n.z);
 vec2 dust=p*.027+offset;
 float broad=clouds(dust);
 float detail=clouds(dust*4.7+vec2(.0,.018*broad));
 float lane=p.y+.31*(broad-.5)+.08*(detail-.5);
 float density=exp(-abs(lane)*7.)*smoothstep(.28,.81,detail*.58+broad*.42);
 float shadow=exp(-abs(lane+.04*(detail-.5))*44.)*smoothstep(.25,.61,detail);
 vec3 tint=mix(cool,warm,smoothstep(.42,.74,broad));
 vec3 veil=tint*density*(1.-.95*shadow)+cool*.13*broad;
 vec3 color=vec3(.007,.013,.032)+veil*band.z;
 // Last approach: a pair of lights above a wind-swept filament.
 // Reuse the sky noise so the extra detail needs no new texture samples.
 if(voyager.z>0.){
 vec2 q=n.xy-voyager.xy;
 float arc=q.y-.63*q.x+.86*q.x*q.x+.037;
 float fold=arc+.15*(broad-.5)+.032*(detail-.5);
 float lace=exp(-abs(fold)*67.)+.38*exp(-abs(fold+.023)*36.);
 float falloff=exp(-dot(q,q)*4.)*smoothstep(.3,.94,-n.z);
 vec3 emission=vec3(.078,.265,.39)*lace*smoothstep(.24,.78,detail);
 emission+=vec3(.6,.86,1.)*beacon(q);
 emission+=vec3(1.,.71,.41)*beacon(q+vec2(.022,.017))*.66;
 color+=emission*falloff*voyager.z;
 }
 gl_FragColor=vec4(color*exposure,1.);
 }`,
		}),
	);
	sky.renderOrder = -10;

	// A nearer layer of interstellar dust absorbs stars behind it. Fixed geometry
	// allows the flight and orbit cameras to see past its edges independently.
	const veil = new T.Mesh(
		new T.PlaneGeometry(620, 152),
		new T.ShaderMaterial({
			uniforms,
			transparent: true,
			depthWrite: false,
			vertexShader: `varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
			fragmentShader:
				cloudShader +
				`
 varying vec2 v;uniform vec3 cool, warm, band;
 void main(){
 vec2 p=v*vec2(.34,.084);
 float a=clouds(p),b=clouds(p*3.2+vec2(.011*a,.0));
 float body=a*.68+b*.32;
 float opacity=smoothstep(.49,.71,body);
 float edge=exp(-abs(body-.57)*38.);
 float fade=1.-smoothstep(.31,.5,max(abs(v.x-.5),abs(v.y-.5)));
 vec3 tint=mix(cool,warm,smoothstep(.34,.68,b));
 gl_FragColor=vec4(vec3(.009,.014,.029)+tint*edge*.49,exposure*(opacity*.69+edge*.25)*fade*min(band.z,1.));
 }`,
		}),
	);
	veil.position.set(204, 0, -78);
	veil.renderOrder = -2;

	// Three distant objects share one draw call. Spiral arms are sampled in
	// logarithmic polar coordinates so the core stays dense at any distance.
	const geometry = new T.BufferGeometry();
	const positions: number[] = [],
		colors: number[] = [];
	let seed = 431;
	const next = () => {
		seed = (seed * 16807) % 2147483647;
		return seed / 2147483647;
	};
	for (const [x, y, z, size, angle] of [
		[-119, 32, -74, 9, 0.46],
		[112, -19, -69, 9, -0.8],
		[1, 28, -126, 18, -0.39],
	]) {
		for (let i = 0; i < 9200; i++) {
			const r = next() ** 1.8;
			const theta =
				Math.log(0.06 + r) * 3.9 + (i % 2) * Math.PI + next() * 0.66;
			const u = (Math.cos(theta) * r + (next() - 0.5) * 0.16) * size;
			const v = (Math.sin(theta) * r * 0.32 + (next() - 0.5) * 0.09) * size;
			positions.push(
				x + u * Math.cos(angle) - v * Math.sin(angle),
				y + v * Math.cos(angle) + u * Math.sin(angle),
				z + r * Math.sin(theta) * size,
			);
			const power = (1 - r) * (0.15 + next() ** 5);
			colors.push(power * (1 - 0.62 * r), power * 0.76, power * (0.48 + r));
		}
	}
	geometry.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
	geometry.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
	const islands = new T.Points(
		geometry,
		new T.PointsMaterial({
			vertexColors: true,
			size: 1.16,
			sizeAttenuation: false,
			transparent: true,
			depthWrite: false,
			blending: T.AdditiveBlending,
		}),
	);
	islands.renderOrder = -4;
	// A distant occultation visible on the outer route. Only its faint rim and
	// arcs emit light. The dark disk masks stars but never foreground objects.
	const eclipse = new T.Mesh(
		new T.PlaneGeometry(37, 37),
		new T.ShaderMaterial({
			uniforms: {
				tile: uniforms.tile,
				visibility: { value: 0 },
				time: { value: 0 },
			},
			transparent: true,
			depthWrite: false,
			vertexShader: `varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
			fragmentShader: `uniform sampler2D tile;uniform float time,visibility; varying vec2 v;
 void main(){
 vec2 p=mat2(.978,.208,-.208,.978)*v;
 float r=length(p);
 float disk=1.-smoothstep(.168,.185,r);
 float rim=exp(-abs(r-.183)*118.);
 float arc=abs(p.y+.024-.19*exp(-p.x*p.x*24.));
 float fog=texture2D(tile,vec2(p.x*.08+time*.001,p.y*.14)).r;
 float stream=exp(-arc*67.)*exp(-abs(p.x)*3.)*(.62+.38*fog);
 float glow=exp(-abs(r-.2)*9.)*.18;
 float light=(rim*.54+stream+glow)*(1.-disk)*(.87-.55*p.x);
 gl_FragColor=vec4(mix(vec3(.001),vec3(1.,.74,.48),smoothstep(0.,.15,light)),visibility*min(1.,disk+light));
 }`,
		}),
	);
	eclipse.renderOrder = -1;
	const state = { stars: 0, sun: 0, tilt: 0, height: 0 };
	function update(
		distance: number,
		t: number,
		x: number,
		y: number,
		phone: boolean,
	) {
		const index = T.MathUtils.clamp(Math.floor(distance), 0, 5);
		const a = regions[index],
			b = regions[index + 1],
			u = T.MathUtils.smoothstep(distance - index, 0, 1);
		const blend = (from: number, to: number) => T.MathUtils.lerp(from, to, u);
		state.tilt = blend(a.tilt, b.tilt);
		state.height = blend(a.height, b.height);
		state.stars = blend(a.stars, b.stars);
		state.sun = blend(a.sun, b.sun);
		uniforms.cool.value.copy(a.cool).lerp(b.cool, u);
		uniforms.warm.value.copy(a.warm).lerp(b.warm, u);
		uniforms.band.value.set(
			state.tilt,
			state.height,
			blend(a.brightness, b.brightness),
		);
		uniforms.voyager.value.set(
			phone ? -0.05 : -0.14,
			phone ? 0.228 : 0.153,
			T.MathUtils.smoothstep(distance, 5.15, 6),
		);
		uniforms.offset.value.set(distance * 0.006, distance * 0.001);
		veil.position.y = y * 1.15 + Math.sin(t * 0.036) * 0.68;
		veil.position.x = 204 + x * 1.65;
		islands.position.set(phone ? 20 : 0, phone ? 14 : 0, 0);
		islands.rotation.y = (distance - 6) * 0.24;
		islands.material.opacity =
			0.044 + T.MathUtils.smoothstep(distance, 5, 6) * 0.098;
		eclipse.material.uniforms.visibility.value =
			T.MathUtils.smoothstep(distance, 4.05, 4.88) *
			(1 - T.MathUtils.smoothstep(distance, 5.13, 5.96));
		eclipse.visible = eclipse.material.uniforms.visibility.value > 0.001;
		eclipse.material.uniforms.time.value = t;
		eclipse.position.set(phone ? -10 : 0, phone ? 19 : 20, -98);
		return state;
	}
	return { sky, noise, veil, islands, eclipse, update };
}
