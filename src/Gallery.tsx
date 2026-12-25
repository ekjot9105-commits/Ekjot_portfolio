import { useFrame, useLoader } from "@react-three/fiber";
import { useMemo, useRef, useLayoutEffect } from "react";
import * as T from "three";
import { useTrip } from "./navigation";
import { backgrounds, vertex } from "./Passage";
import { landscapeLight } from "./landscapeLight";

const focus = [0.58, 0.765, 0.541, 0.746, 0.545, 0.763];
const approach = [
	[0, 1],
	[-1, 0.75],
	[1, -0.55],
	[-0.45, 1],
	[0.2, -0.65],
	[1, 0.12],
];
const colors = [
	"#ffe2aa",
	"#97c7ff",
	"#ff9031",
	"#f6ab42",
	"#ffe7ae",
	"#ffd19a",
];
const fract = (n: number) => n - Math.floor(n);
function atmosphere() {
	const data = new Float32Array(320 * 3);
	for (let i = 0; i < data.length; i++)
		data[i] = fract(Math.sin(i * 37.33) * 43758.54);
	return data;
}
const motes = `
uniform float t,room;
varying float alpha;
void main(){
 float rise=room==2.? .23:room==3.?-.105:.044;
 float y=fract(position.y+t*rise*(.46+position.z));
 float x=fract(position.x+.046*sin(t*1.42+position.z*77.)+t*.018);
 if(room==2.)x=.1+x*.87;
 vec3 point=vec3((x-.5)*14.,(y-.5)*8.,position.z*4.);
 vec4 view=modelViewMatrix*vec4(point,1.);
 gl_Position=projectionMatrix*view;
 gl_PointSize=(room==3.?47.:room==2.?31.:18.)/-view.z;
 alpha=sin(y*3.14159)*(.6+.38*sin(t*2.7+position.x*50.));
 if(room==1.)alpha*=.14;
 if(room==5.)alpha*=.37;
}`;
const dust = `
uniform vec3 tint;
uniform float room;
varying float alpha;
void main(){
 vec2 p=gl_PointCoord-.5;
 if(room==3.)p.y=2.*p.y+p.x;
 float a=1.-smoothstep(.06,.5,length(p));
 gl_FragColor=vec4(tint,alpha*a);
 #include <colorspace_fragment>
}`;

// Small flock with independently flexing wing tips and a gliding phase.
function Flock({ time }: { time: { value: number } }) {
	const positions = useMemo(() => new Float32Array(7 * 6 * 9), []);
	const mesh = useRef<T.Mesh>(null);
	useFrame(() => {
		const t = time.value;
		for (let i = 0; i < 7; i++) {
			const x = ((t * 0.52 + 1.8) % 19) - 7 - Math.abs(i - 3) * 0.42;
			const y = 1.68 + 0.17 * Math.sin(t * 0.73 + i * 0.4) + 0.09 * (i - 3);
			const z = -1.6 + 0.48 * (i - 3);
			const beat = t * 9 + i * 1.91;
			const flap = 0.5 + 0.5 * Math.sin(t * 1.4 + i * 0.37);
			for (let j = 0; j < 2; j++) {
				const d = (j ? 1 : -1) * 0.105;
				const h = 0.016 + 0.047 * Math.sin(beat) * flap;
				const tip = h + 0.056 * Math.sin(beat - 0.7) * flap;
				const k = (i * 2 + j) * 27;
				positions.set(
					[
						x + 0.05,
						y,
						z,
						x - 0.064,
						y,
						z,
						x + 0.012,
						y + h,
						z + d * 0.57,
						x - 0.064,
						y,
						z,
						x - 0.031,
						y + h,
						z + d * 0.57,
						x + 0.012,
						y + h,
						z + d * 0.57,
						x + 0.012,
						y + h,
						z + d * 0.57,
						x - 0.031,
						y + h,
						z + d * 0.57,
						x - 0.062,
						y + tip,
						z + d,
					],
					k,
				);
			}
		}
		if (mesh.current)
			mesh.current.geometry.attributes.position.needsUpdate = true;
	});
	return (
		<mesh ref={mesh} frustumCulled={false}>
			<bufferGeometry>
				<bufferAttribute attach="attributes-position" args={[positions, 3]} />
			</bufferGeometry>
			<meshBasicMaterial color="#322829" side={T.DoubleSide} fog={false} />
		</mesh>
	);
}

export default function Gallery({
	still,
	loaded,
	phase,
}: {
	still: boolean;
	loaded: { current: number };
	phase: { current: number };
}) {
	const room = useTrip((s) => s.room);
	const art = useLoader(T.TextureLoader, backgrounds[room]);
	art.colorSpace = T.SRGBColorSpace;
	const points = useMemo(atmosphere, []);
	const u = useMemo(
		() => ({
			art: { value: art },
			room: { value: room },
			t: { value: 0 },
			center: { value: new T.Vector2() },
			extent: { value: new T.Vector2() },
			tint: { value: new T.Color(colors[room]) },
		}),
		[art, room],
	);
	const materialArgs = useMemo<[T.ShaderMaterialParameters]>(
		() => [{ uniforms: u }],
		[u],
	);
	const cursor = useRef(new T.Vector2());
	useLayoutEffect(() => {
		loaded.current = room;
		if (room < 5) useLoader.preload(T.TextureLoader, backgrounds[room + 1]);
		return () => {
			loaded.current = -1;
		};
	}, [room, loaded]);
	useFrame(({ camera, pointer }, dt) => {
		if (!(camera instanceof T.PerspectiveCamera)) return;
		if (!still) u.t.value += Math.min(dt, 0.1);
		const t = u.t.value;
		cursor.current.lerp(pointer, 1 - Math.exp(-dt * 3));
		const [dx, dy] = approach[room];
		const s = 1 - T.MathUtils.smootherstep(phase.current, 0.12, 1);
		const x = still ? 0 : 0.015 * Math.sin(t * 0.42) + cursor.current.x * 0.012;
		const y = still ? 0 : 0.011 * Math.sin(t * 0.56) + cursor.current.y * 0.009;
		const ratio = (camera.aspect * 9) / 16;
		const zoom = 1.077 + 0.015 * Math.sin(t * 0.36) + s * 0.29;
		const w = Math.min(1, ratio) / zoom,
			h = Math.min(1, 1 / ratio) / zoom;
		u.extent.value.set(w, h);
		const mid = 0.5 + (focus[room] - 0.5) * Math.min(1, (1 - w) * 1.42);
		u.center.value.set(
			T.MathUtils.clamp(mid + x + s * dx * 0.109, w / 2, 1 - w / 2),
			0.5 + y + s * dy * 0.096,
		);
		camera.position.set(x * 18 + s * dx * 1.9, y * 17 + s * dy, 8 - s * 1.55);
		camera.lookAt(0, 0, 0);
		camera.fov = 48;
		camera.updateProjectionMatrix();
	});
	return (
		<>
			<mesh frustumCulled={false} renderOrder={-10}>
				<planeGeometry args={[2, 2]} />
				<shaderMaterial
					vertexShader={vertex}
					fragmentShader={landscapeLight}
					args={materialArgs}
					depthWrite={false}
					depthTest={false}
				/>
			</mesh>
			{(room === 0 || room === 5) && <Flock time={u.t} />}
			<points frustumCulled={false}>
				<bufferGeometry>
					<bufferAttribute attach="attributes-position" args={[points, 3]} />
				</bufferGeometry>
				<shaderMaterial
					vertexShader={motes}
					fragmentShader={dust}
					args={materialArgs}
					blending={room === 3 ? T.NormalBlending : T.AdditiveBlending}
					transparent
					depthWrite={false}
				/>
			</points>
		</>
	);
}
