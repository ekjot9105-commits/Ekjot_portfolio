import { useFrame } from "@react-three/fiber";
import { useMemo, useRef, useEffect } from "react";
import * as T from "three";
import { settle, useTrip } from "./navigation";

export const backgrounds = [
	"./valley.webp",
	"./room1.webp",
	"./room2.webp",
	"./room3.webp",
	"./room4.webp",
	"./room5.webp",
];

export const vertex = `
varying vec2 screen;
void main(){
 screen=uv;
 gl_Position=vec4(position.xy,0.,1.);
}`;

import { threshold } from "./threshold";
import { Flight } from "./Flight";
// Sample the last presented frame only on a location change. This also
// captures a partially completed pan when the visitor changes course.
export function Passage({
	still,
	loaded,
	phase,
}: {
	still: boolean;
	loaded: { current: number };
	phase: { current: number; direction?: number };
}) {
	const overlay = useRef<T.Mesh>(null);
	const captured = useRef(false);
	const state = useRef({ room: -2, guided: false, width: 0, height: 0 });
	const uniforms = useMemo(
		() => ({
			previous: { value: new T.FramebufferTexture(1, 1) },
			progress: { value: 1 },
			direction: { value: 1 },
			aspect: { value: 1 },
		}),
		[],
	);
	const materialArgs = useMemo<[T.ShaderMaterialParameters]>(
		() => [{ uniforms }],
		[uniforms],
	);
	useEffect(() => () => uniforms.previous.value.dispose(), [uniforms]);
	useFrame(({ gl }, dt) => {
		const { room, intro } = useTrip.getState();
		const s = state.current;
		const { width, height } = gl.domElement;
		const resized = width !== s.width || height !== s.height;
		if (resized || room !== s.room) {
			const animate = !resized && !still;
			if (animate) {
				let tex = uniforms.previous.value;
				if (tex.image.width !== width || tex.image.height !== height) {
					tex.dispose();
					tex = uniforms.previous.value = new T.FramebufferTexture(
						width,
						height,
					);
					tex.minFilter = tex.magFilter = T.LinearFilter;
				}
				gl.copyFramebufferToTexture(tex);
			}
			captured.current = animate;
			phase.current = animate || (intro && !still) ? 0 : 1;
			uniforms.aspect.value = width / height;
			uniforms.direction.value = room < s.room ? -1 : 1;
			phase.direction = uniforms.direction.value;
			Object.assign(s, { room, width, height, guided: intro });
		} else if (still || (s.guided && !intro)) phase.current = 1;
		else if (room < 0 || loaded.current === room) {
			phase.current = Math.min(
				1,
				phase.current + Math.min(dt, 0.1) / (s.guided ? 2.55 : 0.95),
			);
		}
		if (intro && phase.current === 1) settle();
		uniforms.progress.value = T.MathUtils.smoothstep(phase.current, 0, 0.94);
		if (overlay.current)
			overlay.current.visible = captured.current && phase.current < 0.94;
	}, -2);
	return (
		<>
			<Flight phase={phase} />
			<mesh ref={overlay} frustumCulled={false} renderOrder={9999}>
				<planeGeometry args={[2, 2]} />
				<shaderMaterial
					transparent
					depthWrite={false}
					depthTest={false}
					args={materialArgs}
					vertexShader={vertex}
					fragmentShader={threshold}
				/>
			</mesh>
		</>
	);
}
