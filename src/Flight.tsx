import { useFrame } from "@react-three/fiber";
import { useRef, useMemo } from "react";
import { type InstancedMesh, Object3D } from "three";
import { useTrip } from "./navigation";

// Sparse backlit pollen at different depths, carried by the same wind as the fog.
export function Flight({
	phase,
}: {
	phase: { current: number; direction?: number };
}) {
	const group = useRef<InstancedMesh>(null);
	const o = useMemo(() => new Object3D(), []);
	useFrame(({ camera }) => {
		const g = group.current;
		if (!g) return;
		const t = phase.current;
		g.visible = useTrip.getState().intro && t > 0 && t < 1;
		if (!g.visible) return;
		g.position.copy(camera.position);
		g.quaternion.copy(camera.quaternion);
		for (let i = 0; i < g.count; i++) {
			const depth = 1.3 + ((i * 1.713) % 4);
			const swell = Math.sin(t * Math.PI);
			o.position.set(
				(((i * 1.313) % 2) - 1 + (0.5 - t) * (phase.direction ?? 1) * 0.45) *
					depth,
				(((i * 0.741) % 1) - 0.5 + 0.037 * Math.sin(i + t * 5)) * depth,
				-depth,
			);
			o.scale.setScalar(0.003 * swell * (1 + 0.45 * Math.sin(i + t * 9)));
			o.updateMatrix();
			g.setMatrixAt(i, o.matrix);
		}
		g.instanceMatrix.needsUpdate = true;
	});
	return (
		<instancedMesh
			ref={group}
			args={[undefined, undefined, 44]}
			renderOrder={10000}
			frustumCulled={false}
		>
			<sphereGeometry args={[1, 6, 4]} />
			<meshBasicMaterial
				color="#ffe3aa"
				transparent
				opacity={0.65}
				depthWrite={false}
				depthTest={false}
				fog={false}
			/>
		</instancedMesh>
	);
}
