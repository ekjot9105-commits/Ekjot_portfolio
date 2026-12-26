import * as T from "three";

export const gap = 68;
const colors = [
	"#4fafff",
	"#ffd9a3",
	"#ff653b",
	"#ff9b35",
	"#5acde9",
	"#ac91ff",
	"#309bff",
];
const sizes = [10.4, 6, 8.3, 7, 10, 4.9, 8];
export function planet(i: number, maps: T.Texture[]) {
	const r = sizes[i];
	const body = new T.Group();
	body.position.set(
		i * gap + [10, 10, 12, 11, 12, 8, 11][i],
		[-2, -1, -6, 3, -7, -1, -3][i],
		[2, 5, 6].includes(i) ? -18 : -10,
	);
	const uniforms = {
		tile: { value: maps[0] },
		day: { value: maps[0] },
		night: { value: maps[1] },
		cloud: { value: maps[2] },
		moon: { value: maps[3] },
		kind: { value: i },
		occluder: { value: new T.Vector3() },
		t: { value: 0 },
		hue: { value: new T.Color(colors[i]) },
	};
	const vertexShader = `
 varying vec3 N,V; varying vec2 st;
 void main(){vec4 w=modelMatrix*vec4(position,1.);N=mat3(modelMatrix)*normal;V=cameraPosition-w.xyz;st=uv;gl_Position=projectionMatrix*viewMatrix*w;}`;
	const geometry = new T.SphereGeometry(r, 112, 72);
	const mat = new T.ShaderMaterial({
		uniforms,
		vertexShader,
		fragmentShader: `
 varying vec3 N,V; varying vec2 st;
 uniform sampler2D tile,day,night,cloud,moon;
 uniform float kind,t;
 uniform vec3 hue,occluder;
 // Sample a periodic longitude domain with explicit gradients at the wrap.
 float field(vec2 uv){
 vec2 dx=dFdx(uv),dy=dFdy(uv);
 return textureGrad(tile,uv,dx-round(dx),dy-round(dy)).r;
 }
 float turbulence(vec2 uv){
 return .51*field(uv)+.27*field(uv*2.)+.14*field(uv*4.)+.08*field(uv*8.);
 }
 // Broad features wrap around the poles without a longitude seam.
 float geology(vec2 uv,float scale){
 float a=uv.x*6.283185,b=(uv.y-.5)*3.141593;
 vec3 sphere=vec3(cos(a)*cos(b),sin(b),sin(a)*cos(b));
 return turbulence((sphere.xy+sphere.z*vec2(.55,-.62))*scale+.4);
 }
 float crater(vec2 uv){
 vec2 p=uv*vec2(28.,14.);
 vec2 cell=floor(p);
 float seed=textureLod(tile,(mod(cell,vec2(28.,14.))+.5)/256.,0.).r;
 float radius=length(fract(p)-.5)/(.11+.29*seed);
 return smoothstep(.53,.87,seed)*(.21*exp(-35.*(radius-1.)*(radius-1.))-.22*(1.-smoothstep(.5,1.,radius)));
 }
 vec3 weather(vec2 uv,bool deep){
 vec2 p=uv;
 vec2 eye=vec2(fract(uv.x-(deep?.26:.74)-.001*t+.5)-.5,p.y-(deep?.56:.59))*vec2(4.,7.);
 float radius=length(eye);
 float spin=3.1*exp(-8.*radius*radius);
 vec2 vortex=mat2(cos(spin),sin(spin),-sin(spin),cos(spin))*eye-eye;
 vec2 flow=p+vortex/vec2(4.,7.);
 flow.x+=sin(flow.y*38.)*.002*tanh(t*.08);
 float eddy=turbulence(flow*vec2(1.,.21));
 float y=flow.y+.023*(eddy-.5);
 float bands=.5+.16*sin(y*71.+sin(y*19.)*2.)+.13*sin(y*183.)+.075*sin(y*480.)+.56*(eddy-.5);
 vec3 low=deep?vec3(.004,.025,.17):vec3(.076,.034,.145);
 vec3 high=deep?vec3(.14,.59,.92):vec3(.78,.57,.95);
 vec3 gas=mix(low,high,smoothstep(.12,.96,bands));
 gas=mix(gas,low,.86*exp(-115.*radius*radius));
 gas+=vec3(.46,.34,.23)*exp(-700.*pow(abs(radius-.155),2.));
 return gas;
 }
 void main(){
 vec3 n=normalize(N),v=normalize(V),sun=normalize(vec3(-.78,.53,-.43));
 float d=dot(n,sun),edge=pow(1.-max(0.,dot(n,v)),3.);
 vec2 q=st+vec2(.003*t,0.);
 float rock=texture2D(moon,q).r;
 float dust=texture2D(cloud,q+vec2(t*.0027,0.)).b;
 // Warp the fracture paths with three scales of mineral noise.
 float terrain=(kind==5. || kind==6.)?.5:geology(q,.047);
 float mineral=kind==5.?.5:geology(q,.28);
 float veins=abs(terrain+.21*(mineral-.5)-.52);
 float fissure=1.-smoothstep(.002,.009+fwidth(veins)*.6,veins);
 float height=kind==0.?texture2D(cloud,q).r:terrain+.27*mineral-.048*fissure;
 if(kind==1.){rock=max(.04,rock+crater(q)+.56*crater(q*2.));height=rock+.13*mineral-.11*fissure;}
 vec3 slope=dFdx(height)*cross(dFdy(n),n)+dFdy(height)*cross(n,dFdx(n));
 float relief=dot(slope,sun)/max(.000001,length(cross(dFdx(n),dFdy(n))));
 if(kind<3. || kind==4.)d+=clamp(relief*.003,-.135,.135)*smoothstep(-.15,.22,d);
 float light=.027+max(0.,d)*1.55;
 vec3 col;
 if(kind==0.){
 vec3 land=texture2D(day,q).rgb;
 float ocean=texture2D(cloud,q).g;
 vec3 base=mix(pow(land,vec3(1.75)),vec3(.006,.075,.19),ocean*.58);
 float shade=texture2D(cloud,q+vec2(t*.0027-.0016,.001)).b;
 base*=1.-.28*shade;
 base=mix(base,vec3(.91,.94,1.),smoothstep(.04,.92,dust));
 col=base*(.025+1.5*max(0.,d))+pow(texture2D(night,q).rgb,vec3(1.7))*(1.-smoothstep(-.23,.08,d))*1.85;
 col+=vec3(.98,.76,.5)*ocean*pow(max(0.,dot(n,normalize(v+sun))),34.);
 }else if(kind==5. || kind==6.){
 col=weather(q,kind==6.)*(.036+1.46*max(0.,d));
 }else if(kind==1.){
 // Lunar albedo supplies fine ejecta and crater rims.
 vec3 ore=mix(vec3(.41,.155,.066),vec3(.97,.8,.58),smoothstep(.28,.73,terrain));
 col=ore*rock*(.68+.6*mineral-.32*fissure)*light;
 }else if(kind==2.){
 float hot=smoothstep(.31,.7,mineral);
 vec3 crust=mix(vec3(.034,.018,.02),vec3(.31,.122,.064),terrain);
 float glow=exp(-veins*26.)*.38+fissure;
 vec3 lava=mix(vec3(1.,.046,.003),vec3(1.9,.56,.04),hot*fissure);
 float ash=geology(q+vec2(.009*t,0.),.08);
 col=mix(crust*light+lava*glow*hot,vec3(.16,.135,.13)*light,smoothstep(.49,.92,ash)*.76);
 }else if(kind==3.){
 float cells=geology(q+vec2(.001*t,0.),.53);
 float spot=smoothstep(.225,.36,terrain+.08*(mineral-.5));
 col=mix(vec3(.88,.042,.001),vec3(1.85,.94,.19),smoothstep(.29,.82,cells))*(.17+.83*spot);
 col*=.97-.49*edge;
 }else{
 vec3 ice=mix(vec3(.012,.17,.28),vec3(.78,.95,1.),smoothstep(.21,.73,terrain));
 float cap=smoothstep(.17,.39,abs(q.y-.5)+.14*(mineral-.5));
 col=mix(ice,vec3(.94,.99,1.),cap)*light*(.72+.51*mineral);
 col+=vec3(.006,.37,.55)*fissure*(.27+mineral);
 col+=vec3(.64,.95,1.)*pow(max(0.,dot(n,normalize(v+sun))),48.);
 }
 if(kind==0. || kind==6.){
 float polar=abs(q.y-.5)-.30+.022*sin(q.x*37.699+.32*t)+.033*(terrain-.5);
 float curtain=exp(-abs(polar)*73.)*(.21+.79*mineral);
 col+=mix(vec3(.01,.71,.39),vec3(.32,.07,.91),smoothstep(.0,.03,polar))*curtain*(1.-smoothstep(-.32,.24,d));
 if(kind==0.){
 float flash=pow(max(0.,sin(t*1.38)),64.);
 col+=vec3(.47,.64,1.)*flash*smoothstep(.75,.93,terrain)*dust;
 }
 }
 col+=hue*(edge*1.65+pow(edge,.45)*.17)*smoothstep(-.36,.56,d);
 col+=vec3(.98,.44,.15)*exp(-abs(d)*19.)*.072;
 vec3 delta=occluder-n;
 float penumbra=length(delta-sun*dot(delta,sun));
 if(kind!=3. && dot(delta,sun)>0.)col*=.18+.82*smoothstep(.068,.16,penumbra);
 gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
 }`,
	});
	const globe = new T.Mesh(geometry, mat);
	globe.rotation.set(0.18, 1.35 + i * 0.71, -0.28);
	body.add(globe);
	const air = new T.Mesh(
		geometry,
		new T.ShaderMaterial({
			vertexShader,
			uniforms,
			transparent: true,
			depthWrite: false,
			side: T.BackSide,
			blending: T.AdditiveBlending,
			fragmentShader: `
 varying vec3 N,V; uniform vec3 hue,occluder;uniform float kind;
 void main(){vec3 n=normalize(N);float l=dot(n,normalize(vec3(-.78,.53,-.43)));
 float a=pow(max(0.,1.-abs(dot(n,normalize(V)))*2.65),3.);
 gl_FragColor=vec4(hue,a*(kind==3.?1.:smoothstep(-.27,.85,l)));}
 `,
		}),
	);
	air.scale.setScalar(i === 3 ? 1.09 : 1.034);
	if (i === 3 || i === 4) {
		// Curved magnetic loops on Helios and expanding vapor jets on Titan.
		const count = i === 3 ? 9 : 5;
		for (let k = 0; k < count; k++) {
			const a = k * 2.399 + (i === 4 ? 1.95 : 0);
			const points = [];
			for (let m = 0; m <= 24; m++) {
				const u = m / 24;
				const rise =
					i === 3
						? Math.sin(u * Math.PI) * (0.06 + 0.04 * Math.cos(k))
						: u * 0.13;
				const angle = a + (i === 3 ? 0.14 * u : 0.016 * u * u);
				points.push(
					new T.Vector3(Math.cos(angle), Math.sin(angle), 0.12)
						.normalize()
						.multiplyScalar(r * (0.995 + rise)),
				);
			}
			const strand = new T.Mesh(
				new T.TubeGeometry(
					new T.CatmullRomCurve3(points),
					24,
					r * (i === 3 ? 0.005 : 0.009),
					6,
					false,
				),
				new T.ShaderMaterial({
					uniforms: {
						time: uniforms.t,
						phase: { value: k },
						hue: uniforms.hue,
					},
					transparent: true,
					depthWrite: false,
					blending: T.AdditiveBlending,
					vertexShader: `varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
					fragmentShader: `varying vec2 v;uniform float time,phase;uniform vec3 hue;
 void main(){float wave=.5+.5*sin(v.x*8.-time*2.+phase);
 gl_FragColor=vec4(hue+vec3(.12),(.18+.62*wave)*(1.-smoothstep(.24,1.,v.x)));}`,
				}),
			);
			body.add(strand);
		}
	}
	body.add(air);
	if (i === 2 || i === 5 || i === 6) {
		const rings = new T.Mesh(
			new T.RingGeometry(r * 1.22, r * 2.04, 192),
			new T.ShaderMaterial({
				side: T.DoubleSide,
				transparent: true,
				depthWrite: false,
				uniforms: { r: { value: r }, hue: uniforms.hue },
				vertexShader: `varying vec3 p,offset;void main(){p=position;offset=mat3(modelMatrix)*p;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
				fragmentShader: `varying vec3 p,offset;uniform float r;uniform vec3 hue,occluder;
 void main(){float d=length(p)/r;float width=fwidth(d);
 float f=.49+.18*sin(d*78.)+.14*sin(d*389.)*(1.-smoothstep(.003,.012,width));
 f+=.12*cos(d*1100.)*(1.-smoothstep(.001,.004,width));
 f*=.23+.77*smoothstep(.002,.009,abs(d-1.54));
 vec3 sun=normalize(vec3(-.78,.53,-.43));
 float along=dot(offset,sun);
 if(along<0.)f*=mix(.09,1.,smoothstep(.95,1.06,length(offset-sun*along)/r));
 gl_FragColor=vec4(mix(hue,vec3(1.),.44),f*smoothstep(1.22,1.45,d)*(1.-smoothstep(1.86,2.04,d))*smoothstep(.008,.026,abs(d-1.78)));}`,
			}),
		);
		rings.rotation.set(1.24, 0.12, 0.4);
		rings.rotateOnWorldAxis(new T.Vector3(0, 0, 1), i === 5 ? 0.55 : -0.34);
		body.add(rings);
		if (i === 5) {
			// Match cloud latitude to the physical ring plane.
			globe.quaternion.copy(rings.quaternion);
			globe.rotateX(Math.PI / 2);
			const positions = [];
			let seed = 512;
			const random = () => {
				seed = (seed * 16807) % 2147483647;
				return seed / 2147483647;
			};
			for (let k = 0; k < 3400; k++) {
				const a = random() * Math.PI * 2;
				const radius =
					r *
					(random() < 0.7 ? 1.65 + random() * 0.085 : 1.89 + random() * 0.045);
				positions.push(
					radius * Math.cos(a),
					radius * Math.sin(a),
					(random() - 0.5) * 0.11,
				);
			}
			const ice = new T.BufferGeometry();
			ice.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
			const debris = new T.Points(
				ice,
				new T.PointsMaterial({
					color: 0xe6d6ff,
					size: 0.046,
					transparent: true,
					opacity: 0.39,
					depthWrite: false,
				}),
			);
			debris.name = "ring ice";
			rings.add(debris);
		}
	}
	const satellite = new T.Mesh(
		new T.SphereGeometry(r * 0.116, 36, 24),
		new T.MeshStandardMaterial({
			map: maps[3],
			bumpMap: maps[3],
			bumpScale: 0.04,
			roughness: 0.94,
		}),
	);
	satellite.visible = i !== 3;
	body.add(satellite);
	return { body, uniforms, satellite, r };
}
