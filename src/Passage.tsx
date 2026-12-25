import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as T from "three";
export const backgrounds = [
	"/valley.webp",
	"/room1.webp",
	"/room2.webp",
	"/room3.webp",
	"/room4.webp",
	"/room5.webp",
];
export const palette = [
	"#ffdc99",
	"#9fbfff",
	"#ff853d",
	"#f4c878",
	"#ffcf88",
	"#ff9276",
];

// Offset, elevation, dolly, aim height and roll at the start of each shot.
export function passage(room: number, u: number) {
	const s = 1 - T.MathUtils.smootherstep(u, 0.08, 1);
	const arc = Math.sin(u * Math.PI) * s;
	switch (room) {
		case 0:
			return [0, 1.15 * s, 2 * s, 1.22 * s, 0];
		case 1:
			return [-2.3 * s, 1.36 * s, -1.45 * s, 1.92 * s, -0.055 * s];
		case 2:
			return [1.94 * s + arc, 0.5 * s, 1.6 * s, 1.33 * s, 0.055 * arc];
		case 3:
			return [-1.3 * arc, 2.4 * s, 1.35 * s, 1.29 * s, 0];
		case 4:
			return [-1.8 * s, 0.61 * s, -1.75 * s, 1.7 * s, 0.064 * s];
		default:
			return [1.7 * s, 0.92 * s, 2.1 * s - arc, 1.35 * s, 0];
	}
}
export function Air({ room, still }: { room: number; still: boolean }) {
	const points = useRef<T.Points>(null);
	const seeds = useMemo(
		() =>
			Array.from({ length: 420 }, (_, i) => [
				Math.sin(i * 323.4) * 5,
				Math.cos(i * 22.8) * 3,
				Math.sin(i * 1.73) * 2.4,
				0.5 + 0.5 * Math.sin(i * 37),
			]),
		[],
	);
	const positions = useMemo(() => new Float32Array(seeds.length * 3), [seeds]);
	useFrame(({ clock }) => {
		if (!points.current) return;
		const t = still ? 0 : clock.elapsedTime;
		for (let i = 0; i < seeds.length; i++) {
			const [x, y, z, size] = seeds[i];
			const speed = room === 2 ? 1.36 : room === 3 ? -0.4 : 0.115;
			positions[i * 3] = x + Math.sin(t * 0.58 + y) * 0.32;
			positions[i * 3 + 1] =
				((((y + 6 + t * speed * (0.4 + size)) % 6) + 6) % 6) - 1.2;
			positions[i * 3 + 2] = z;
		}
		points.current.geometry.attributes.position.needsUpdate = true;
	});
	return (
		<points ref={points} frustumCulled={false} position={[room * 12, 0, 0]}>
			<bufferGeometry>
				<bufferAttribute attach="attributes-position" args={[positions, 3]} />
			</bufferGeometry>
			<pointsMaterial
				color={palette[room]}
				transparent
				opacity={room === 2 ? 0.91 : 0.56}
				depthWrite={false}
				size={room === 2 ? 0.026 : 0.012}
				blending={T.AdditiveBlending}
			/>
		</points>
	);
}
