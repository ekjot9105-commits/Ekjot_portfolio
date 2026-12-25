import * as T from "three";

export const gap = 68;
const colors = [
	"#4fafff",
	"#ffd9a3",
	"#ff653b",
	"#ff9b35",
	"#5acde9",
	"#ac91ff",
	"#ff967c",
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
 uniform sampler2D day,night,cloud,moon;
 uniform float kind,t;
 uniform vec3 hue,occluder;
 void main(){
 vec3 n=normalize(N),v=normalize(V),sun=normalize(vec3(-.78,.53,-.43));
 float d=dot(n,sun),edge=pow(1.-max(0.,dot(n,v)),3.);
 vec2 q=st+vec2(.003*t,0.);
 float rock=texture2D(moon,q).r;
 float dust=texture2D(cloud,q+vec2(t*.0027,0.)).b;
 // Resolve sun-facing ridges from the surface height gradient.
 float height=kind==0.?texture2D(cloud,q).r:rock;
 vec3 slope=dFdx(height)*cross(dFdy(n),n)+dFdy(height)*cross(n,dFdx(n));
 float relief=dot(slope,sun)/max(.000001,length(cross(dFdx(n),dFdy(n))));
 if(kind!=3. && kind!=5.)d+=clamp(relief*.003,-.135,.135)*smoothstep(-.15,.22,d);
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
 }else if(kind==3.){
 col=mix(vec3(.77,.046,.001),vec3(1.,.87,.4),rock*.81+dust*.42)+.25*edge;
 }else{
 float latitude=st.y+.014*dust+.006*rock;
 float stripes=.5+.28*sin(latitude*130.)+.14*sin(latitude*453.)+.08*sin(latitude*810.);
 if(kind==4.)rock=mix(rock,.87,smoothstep(.22,.42,abs(st.y-.5)+dust*.1));
 if(kind==2.)rock*=.79+.34*texture2D(moon,q*3.).r;
 float grain=kind==5.?stripes*.4+rock*.6:pow(rock,1.32)+dust*.19;
 col=mix(hue,vec3(1.),grain*.47)*grain*(.023+max(0.,d)*1.75);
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
	air.scale.setScalar(1.034);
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
 void main(){float d=length(p)/r;float f=.48+.2*sin(d*78.)+.15*sin(d*389.)+.11*cos(d*1100.);
 vec3 sun=normalize(vec3(-.78,.53,-.43));
 float along=dot(offset,sun);
 if(along<0.)f*=mix(.09,1.,smoothstep(.95,1.06,length(offset-sun*along)/r));
 gl_FragColor=vec4(mix(hue,vec3(1.),.44),f*smoothstep(1.22,1.45,d)*(1.-smoothstep(1.86,2.04,d))*smoothstep(.008,.026,abs(d-1.78)));}`,
			}),
		);
		rings.rotation.set(1.24, 0.12, 0.4);
		rings.rotateOnWorldAxis(new T.Vector3(0, 0, 1), i === 5 ? 0.55 : -0.34);
		body.add(rings);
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
