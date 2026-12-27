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
// The same mipmapped scalar volume drives every world. The surface samples
// its own rotating unit sphere, so detail remains isotropic at the poles.
export function surfaceNoise() {
	let seed = 49201;
	const data = new Uint8Array(64 ** 3);
	for (let k = 0; k < data.length; k++) {
		seed = (seed * 16807) % 2147483647;
		data[k] = seed >>> 23;
	}
	const volume = new T.Data3DTexture(data, 64, 64, 64);
	volume.format = T.RedFormat;
	volume.wrapS = volume.wrapT = volume.wrapR = T.RepeatWrapping;
	volume.magFilter = T.LinearFilter;
	volume.minFilter = T.LinearMipmapLinearFilter;
	volume.generateMipmaps = true;
	volume.needsUpdate = true;
	return volume;
}
export function planet(i: number, maps: T.Texture[], volume: T.Data3DTexture) {
	const r = sizes[i];
	const body = new T.Group();
	body.position.set(
		i * gap + [10, 10, 12, 11, 12, 8, 11][i],
		[-2, -1, -6, 3, -7, -1, -3][i],
		[2, 5, 6].includes(i) ? -18 : -10,
	);
	const uniforms = {
		volume: { value: volume },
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
 varying vec3 N,V,localNormal; varying vec2 st;
 void main(){vec4 w=modelMatrix*vec4(position,1.);N=mat3(modelMatrix)*normal;V=cameraPosition-w.xyz;st=uv;localNormal=normal;gl_Position=projectionMatrix*viewMatrix*w;}`;
	const geometry = new T.SphereGeometry(r, 160, 104);
	const mat = new T.ShaderMaterial({
		uniforms,
		vertexShader,
		fragmentShader: `
 varying vec3 N,V,localNormal; varying vec2 st;
 uniform highp sampler3D volume;
 uniform sampler2D day,night,cloud,moon;
 uniform float kind,t;
 uniform vec3 hue,occluder;

 float field(vec3 p){return texture(volume,p).r;}
 float fbm(vec3 p){
 return .49*field(p)+.26*field(p.yzx*2.07+.37)+.14*field(p.zxy*4.17+.54)
       +.075*field(p*8.7+.1)+.035*field(p.yzx*17.8);
 }
 vec3 spin(vec3 p,float angle){
 float c=cos(angle),s=sin(angle);
 return vec3(c*p.x+s*p.z,p.y,c*p.z-s*p.x);
 }
 // A spherical cut through randomly offset cavities. Each rim fades
 // before its cell boundary and the radius varies independently.
 float crater(vec3 p){
 vec3 cell=floor(p);
 vec3 seed=fract(sin(vec3(dot(cell,vec3(19.,37.,53.)),dot(cell,vec3(31.,61.,17.)),dot(cell,vec3(29.,7.,41.))))*7321.);
 float radius=.16+.19*seed.y;
 float r=length(fract(p)-.5-(seed-.5)*.23)/radius;
 return .26*exp(-48.*(r-1.)*(r-1.))-.28*(1.-smoothstep(.55,1.,r));
 }
 vec3 weather(vec3 p,bool deep){
 // Wind shear follows latitude. Rotate the sampling point around a
 // local storm axis rather than stretching the longitude texture.
 vec3 axis=normalize(deep?vec3(.15,.14,1.):vec3(-.14,.18,-1.));
 vec3 delta=p-axis;
 float radius=length(delta*vec3(1.,1.85,1.));
 float spinAngle=3.6*exp(-6.*radius*radius);
 vec3 flow=p*cos(spinAngle)+cross(axis,p)*sin(spinAngle)+axis*dot(axis,p)*(1.-cos(spinAngle));
 float broad=fbm(flow*.079);
 // Break up the long jet streams with short, cross-wind cloud ridges.
 float cloudlets=fbm(flow*.65+broad*.04);
 float detail=field(flow*3.8);
 float convection=cloudlets-.5+.28*(detail-.5);
 float y=flow.y+.085*(broad-.5);
 vec3 stream=spin(flow,.035*sin(y*35.+.05*t));
 float eddy=fbm(stream*vec3(.19,.77,.19));
 float wisps=fbm(stream*vec3(.85,2.35,.85));
 float lat=y+.025*(eddy-.5)+.012*convection;
 float belts=.5+.17*sin(lat*24.+sin(lat*11.)*2.)+.09*sin(lat*86.)+.055*sin(lat*177.);
 float bands=mix(belts,.44,deep?.77:.18)+.58*(eddy-.5)+.28*(wisps-.5)+.56*(broad-.5);
 bands+=convection*(deep?.69:.36);
 vec3 low=deep?vec3(.002,.014,.091):vec3(.069,.029,.134);
 vec3 high=deep?vec3(.09,.54,.85):vec3(.89,.69,.96);
 vec3 gas=mix(low,high,smoothstep(.15,.94,bands));
 gas+=vec3(.19,.3,.39)*smoothstep(.6,.92,eddy)*smoothstep(.36,.72,wisps);
 if(deep){
 // Bright methane clouds curling around the dark eye and polar streams.
 float shelf=smoothstep(.49,.77,eddy+.61*convection);
 gas+=vec3(.17,.36,.45)*shelf*smoothstep(.52,.72,cloudlets);
 gas*=.7+.32*smoothstep(-.4,.38,p.y);
 }else{
 gas+=vec3(.12,.065,.036)*smoothstep(.49,.78,broad)*(.53+convection);
 }
 float rim=radius+.062*(eddy-.5)+.046*convection-.205;
 gas+= (deep?vec3(.12,.38,.5):vec3(.6,.34,.21))*exp(-440.*rim*rim)*(.36+wisps);
 return mix(gas,low,.91*exp(-81.*radius*radius));
 }
 void main(){
 vec3 n=normalize(N),v=normalize(V),sun=normalize(vec3(-.78,.53,-.43));
 float d=dot(n,sun),edge=pow(1.-max(0.,dot(n,v)),3.);
 vec2 q=st+vec2(.003*t,0.);
 vec3 p=spin(normalize(localNormal),.018849556*t);
 float terrain=(kind==5. || kind==6.)?.5:fbm(p*.071);
 float mineral=kind==5.?.5:fbm(p*.49);
 float fine=field(p*3.8);
 float veins=abs(terrain+.14*(mineral-.5)-.51);
 float width=max(.002,fwidth(veins));
 float fissure=1.-smoothstep(.002,.009+width*.45,veins);
 float rock=0.;
 float height=terrain+.21*mineral-.09*fissure;
 if(kind==0.)height=texture2D(cloud,q).r;
 if(kind==1.){
 rock=texture2D(moon,q).r+.68*crater(p*4.7)+.4*crater(p*15.1)+.22*crater(p*39.7);
 rock=clamp(rock,.06,1.);
 height=rock+.12*mineral+.03*fine;
 }
 vec3 slope=dFdx(height)*cross(dFdy(n),n)+dFdy(height)*cross(n,dFdx(n));
 float relief=dot(slope,sun)/max(.000001,length(cross(dFdx(n),dFdy(n))));
 if(kind<3. || kind==4.)d+=clamp(relief*.003,-.135,.135)*smoothstep(-.15,.22,d);
 // Strengthen relief only around the lunar terminator. Crater walls
 // retain a low reflected fill instead of turning solid black.
 if(kind==1.)d+=clamp(relief*.003,-.105,.105)*(1.-smoothstep(.0,.65,abs(d)));
 float light=.055+max(0.,d)*1.26;
 vec3 col;
 if(kind==0.){
 vec2 skyUV=q+vec2(.00043*t,0.);
 float dust=texture2D(cloud,skyUV).b;
 vec3 land=texture2D(day,q).rgb;
 float ocean=texture2D(cloud,q).g;
 vec3 base=mix(pow(land,vec3(1.75)),vec3(.006,.075,.19),ocean*.58);
 float shade=texture2D(cloud,skyUV+vec2(-.0016,.001)).b;
 base*=1.-.38*shade;
 base=mix(base,vec3(.91,.94,1.),smoothstep(.04,.92,dust));
 // A narrow, sun-facing band separates water and cloud at the horizon.
 col=vec3(.09,.34,.65)*edge*smoothstep(-.12,.54,d)+base*(.025+1.5*max(0.,d))+pow(texture2D(night,q).rgb,vec3(1.7))*(1.-smoothstep(-.23,.08,d))*1.85;
 col+=vec3(.98,.76,.5)*ocean*pow(max(0.,dot(n,normalize(v+sun))),44.)*(1.-dust);
 }else if(kind==5. || kind==6.){
 col=weather(p,kind==6.)*(.063+1.35*max(0.,d));
 }else if(kind==1.){
 // Lunar albedo supplies fine ejecta and crater rims.
 vec3 ore=mix(vec3(.41,.155,.066),vec3(.97,.8,.58),smoothstep(.28,.73,terrain));
 col=ore*rock*(.57+.62*mineral+.22*fine)*light;
 }else if(kind==2.){
 float hot=smoothstep(.31,.7,mineral);
 vec3 crust=mix(vec3(.034,.018,.02),vec3(.31,.122,.064),terrain);
 // Local vents pulse at independent phases in the rotating crust.
 float vent=smoothstep(.58,.73,mineral)*pow(max(0.,sin(t*.91+terrain*39.+mineral*9.)),8.);
 float glow=(exp(-veins*26.)*.38+fissure)*(1.+1.6*vent);
 vec3 lava=mix(vec3(1.,.046,.003),vec3(1.9,.56,.04),hot*fissure);
 float ash=fbm(spin(p,.012*t)*.12);
 crust*=.53+.6*mineral+.31*fine;
 col=mix(crust*light+lava*glow*hot,vec3(.16,.135,.13)*light,smoothstep(.49,.92,ash)*.76);
 }else if(kind==3.){
 float cells=fbm(spin(p,.004*t)*1.22+terrain*.026);
 cells+=.14*(fine-.5);
 float spot=smoothstep(.285,.43,terrain+.08*(mineral-.5));
 col=mix(vec3(.5,.016,.001),vec3(1.45,.71,.115),smoothstep(.29,.82,cells))*(.17+.83*spot);
 col*= (.95-.52*edge)*(.63+.7*mineral);
 col+=vec3(.54,.22,.036)*smoothstep(.52,.76,cells)*edge*(.7+.3*sin(t+mineral*18.));
 }else{
 vec3 ice=mix(vec3(.012,.17,.28),vec3(.44,.71,.82),smoothstep(.21,.73,terrain));
 float cap=smoothstep(.17,.39,abs(q.y-.5)+.14*(mineral-.5));
 col=mix(ice,vec3(.64,.82,.9),cap*.75)*light*(.52+.52*mineral+.23*fine)*(1.-.65*fissure);
 col+=vec3(.006,.18,.32)*fissure*(.27+mineral);
 float splinter=abs(mineral+.05*(fine-.5)-.5);
 col+=vec3(.09,.22,.27)*(1.-smoothstep(.0,.018,splinter))*exp(-veins*26.);
 // Light only one lip of each ice fracture. Derivative width keeps
 // subpixel cracks from sparkling during a camera move.
 float shelf=smoothstep(.009,.018+width,veins)*(1.-smoothstep(.018,.039+width,veins));
 col*=.84+.27*fine;
 col+=vec3(.09,.21,.24)*shelf*light*smoothstep(.46,.55,terrain);
 col+=vec3(.64,.95,1.)*pow(max(0.,dot(n,normalize(v+sun))),48.);
 }
 if(kind==0. || kind==6.){
 float polar=abs(q.y-.5)-.30+.022*sin(q.x*37.699+.32*t)+.033*(terrain-.5);
 float curtain=exp(-abs(polar)*73.)*(.21+.79*mineral);
 if(kind==6.)curtain*=1.45+.52*sin(36.*p.x+12.*p.z+t*.52);
 col+=mix(vec3(.01,.71,.39),vec3(.32,.07,.91),smoothstep(.0,.03,polar))*curtain*(1.-smoothstep(-.32,.24,d));
 if(kind==0.){
 float dust=texture2D(cloud,q+vec2(.00043*t,0.)).b;
 float flash=pow(max(0.,sin(t*1.38)),64.);
 col+=vec3(.47,.64,1.)*flash*smoothstep(.75,.93,terrain)*dust;
 }
 }
 if(kind!=3.)col+=hue*(edge*1.25+pow(edge,.45)*.115)*smoothstep(-.36,.56,d);
 if(kind==0.||kind==2.)col+=vec3(.98,.44,.15)*exp(-abs(d)*19.)*.06;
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
	if (i === 5 || i === 6) {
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
 // Ring material keeps its optical density inside the planet shadow.
 float illumination=along<0.?mix(.12,1.,smoothstep(.96,1.08,length(offset-sun*along)/r)):1.;
 f*=1.-.52*exp(-abs(d-1.65)*80.);
 gl_FragColor=vec4(mix(hue,vec3(1.),.44)*illumination,f*smoothstep(1.22,1.45,d)*(1.-smoothstep(1.86,2.04,d))*smoothstep(.008,.026,abs(d-1.78)));}`,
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
