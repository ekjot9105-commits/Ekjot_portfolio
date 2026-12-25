import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as T from "three";
import { useTrip } from "./navigation";

// A camera-relative volume. The folded surfaces travel through the near
// plane at different depths while the chapter behind them comes into view.
const vertex = `
uniform float t,room;
varying vec2 v; varying vec3 surface;
varying float seed,fade;
float rand(float x){return fract(sin(x*31.13)*15873.22);}
mat2 turn(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
void main(){
 float i=float(gl_InstanceID)+1.;
 seed=rand(i);
 float k=rand(i+32.);
 float f=fract(t*(.67+.54*k)+rand(i+87.));
 float z=7.-f*6.77;
 vec3 c=vec3((seed-.5)*5.,(k-.5)*3.6,-z);
 v=uv;
 vec3 b=position;
 float spin=i*6.+t*(5.+k*9.);
 if(room==3.||room==4.){
 float x=b.x;
 b.z=.32*abs(x)+.065*sin(x*8.+spin)+.45*x*x;
 if(room==3.){
 b.x*=.57*pow(max(0.,1.-4.*b.y*b.y),.72)*(1.+.08*sin(b.y*32.));
 b.x+=.11*b.y*b.y;
 }
 b*=room==4.?.29:.16;
 b.xz=turn(spin)*b.xz;
 b.yz=turn(spin*.51)*b.yz;
 b.xy=turn(spin*.82)*b.xy;
 c.x+=sin(t*4.+i)*.56;
 c.y+=room==3.?1.5-3.*t:sin(spin*.48)*.65;
 }else{
 float a=6.283*seed+t*.63;
 c.xy=vec2(cos(a),sin(a))*(.42+2.5*k);
 b.xy*=vec2(.016,.048+.26*f*f);
 if(room==2.){
 c.y+=t*3.-1.6;
 b.xy=turn(.23*sin(i))*b.xy;
 }else{
 b.xy=turn(a-1.571)*b.xy;
 if(room==5.) {c.y*=.28; b.xy*=vec2(1.25,.13); c.y+=.12*sin(i+6.*t);}
 if(room==0.) b.xy*=vec2(.87,.24);
 }
 }
 fade=smoothstep(.0,.17,f)*(1.-smoothstep(.85,1.,f))*smoothstep(.04,.29,t)*(1.-smoothstep(.68,.97,t));
 surface=c+b; gl_Position=projectionMatrix*vec4(c+b,1.);
}`;
const fragment = `
uniform float room;
varying vec2 v; varying vec3 surface;
varying float seed,fade;
void main(){
 vec2 p=v-.5;
 float a=fade;
 vec3 color;
 if(room==3.||room==4.){
 float sun=.42+.58*abs(normalize(cross(dFdx(surface),dFdy(surface))).z);
 sun*=.81+.19*sin(seed*72.+p.x*2.);
 if(room==3.){
 color=mix(vec3(.61,.12,.018),vec3(1.,.84,.21),seed);
 color+=.23*exp(-abs(p.x)*55.)+.12*pow(abs(sin((p.y-abs(p.x)*.43)*21.)),14.);
 }else{
 color=vec3(1.,.86,.58);
 if(abs(p.x)<.37 && abs(p.y)<.38 && fract(v.y*16.)<.21)color*=.38;
 if(max(abs(p.x),abs(p.y))>.46)color*=vec3(.72,.44,.18);
 }
 color*=sun;
 }else{
 float d=length(p);
 a*=max(0.,1.-2.*d);
 color=room==1.?vec3(.68,.9,1.):vec3(1.,.61,.13);
 color+=.56*exp(-10.*d);
 }
 gl_FragColor=vec4(color,a);
}`;

export function Flight({ phase }: { phase: { current: number } }) {
	const ref = useRef<T.InstancedMesh>(null);
	const uniforms = useMemo(() => ({ room: { value: 0 }, t: { value: 0 } }), []);
	const args = useMemo<[T.ShaderMaterialParameters]>(
		() => [{ uniforms }],
		[uniforms],
	);
	useFrame(() => {
		const mesh = ref.current;
		if (!mesh) return;
		const { room, intro } = useTrip.getState();
		mesh.visible = intro && phase.current > 0 && phase.current < 1;
		if (!mesh.visible) return;
		mesh.count = room === 4 ? 24 : room === 3 ? 90 : 360;
		uniforms.room.value = room;
		uniforms.t.value = phase.current;
	});
	return (
		<instancedMesh
			args={[undefined, undefined, 360]}
			ref={ref}
			renderOrder={10000}
			frustumCulled={false}
		>
			<planeGeometry args={[1, 1, 8, 10]} />
			<shaderMaterial
				args={args}
				vertexShader={vertex}
				fragmentShader={fragment}
				depthTest={false}
				depthWrite={false}
				transparent
				side={T.DoubleSide}
				forceSinglePass
			/>
		</instancedMesh>
	);
}
