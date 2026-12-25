import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import { Vector3, PerspectiveCamera, MathUtils } from "three";
import { go, useTrip } from "./navigation";
type Props = { still: boolean; ready: () => void; fail: () => void };
const dark = "#153938",
	rust = "#e35020",
	ivory = "#ffe8b7";
function Shape({
	at,
	size,
	color = dark,
	kind = "box",
	tilt = 0,
}: {
	at: [number, number, number];
	size: [number, number, number];
	color?: string;
	kind?: string;
	tilt?: number;
}) {
	return (
		<mesh position={at} scale={size} rotation-z={tilt}>
			{kind === "box" ? (
				<boxGeometry />
			) : kind === "cone" ? (
				<coneGeometry args={[1, 1, 7]} />
			) : (
				<cylinderGeometry args={[1, kind === "dish" ? 0.24 : 1, 1, 20]} />
			)}
			<meshStandardMaterial flatShading color={color} />
		</mesh>
	);
}
function Terrain() {
	return (
		<>
			<hemisphereLight intensity={1.85} color="#fff1dc" groundColor="#80969d" />
			<directionalLight
				position={[12, 16, 8]}
				intensity={2.1}
				color="#ffd19c"
			/>
			<fog attach="fog" args={["#ffcd9e", 24, 122]} />
			<Shape at={[0, -23, -25]} size={[300, 2, 260]} color="#558084" />
			{Array.from({ length: 48 }, (_, i) => i).map((i) => (
				<Shape
					key={i + 1}
					at={[
						((i % 16) - 8) * 13,
						-14,
						-55 - Math.floor(i / 16) * 25 + 6 * Math.sin(i),
					]}
					size={[18, 43 + 26 * Math.sin(i * 7), 23]}
					color="#48626b"
					kind="cone"
				/>
			))}
			<Shape at={[0, -10, 14]} size={[42, 20, 28]} />
			<Shape at={[0, -10, -43]} size={[21, 20, 26]} />
			{Array.from({ length: 64 }, (_, i) => i).map((i) => (
				<Shape
					key={i + 1}
					at={[
						(i % 2 ? 1 : -1) * (4 + Math.abs(Math.sin(i)) * 6),
						1.4,
						i < 32 ? i % 12 : -31 - (i % 16),
					]}
					size={[1.2, 4 + 3 * Math.sin(i * 4), 1.2]}
					kind="cone"
					color={i % 3 ? "#16504a" : "#34716a"}
				/>
			))}
			<Shape at={[0, -0.16, -15]} size={[3, 0.32, 30]} color="#a9653e" />
			{[-1, 1].map((side) => (
				<group key={side}>
					<Shape at={[side * 1.46, 1, -15]} size={[0.09, 0.1, 30]} />
					{[0, -30].map((z) => (
						<Shape
							key={z}
							at={[side * 1.55, 2, z]}
							size={[0.38, 4, 0.4]}
							color={rust}
						/>
					))}
					{Array.from({ length: 14 }, (_, i) => i).map((i) => (
						<Shape
							key={i + 1}
							at={[side * 1.46, 0.5, -2 * i - 2]}
							size={[0.08, 1, 0.08]}
						/>
					))}
				</group>
			))}
			<Shape kind="round" at={[0, 5, -39]} size={[5, 10, 5]} color={rust} />
			{[3, 7, 9.8].map((y) => (
				<Shape
					key={y}
					kind="round"
					at={[0, y, -39]}
					size={[5.45, 0.45, 5.45]}
					color={ivory}
				/>
			))}
			<Shape kind="round" at={[0, 8.4, -39]} size={[5.05, 2, 5.05]} />
			{Array.from({ length: 11 }, (_, i) => i).map((i) => (
				<Shape
					key={i + 1}
					at={[5 * Math.sin(i * 0.29), 8.4, -39 + 5 * Math.cos(i * 0.29)]}
					size={[0.64, 1.2, 0.65]}
					color="#ffbc51"
				/>
			))}
			<Shape at={[0, 1, -33.95]} size={[1.8, 2, 0.3]} />
			<Shape at={[0, 2.18, -33.8]} size={[2, 0.12, 0.25]} color="#ffcf65" />
			<Shape at={[0, 11, -39]} size={[1, 3, 1]} />
			<Shape
				at={[0, 13, -39]}
				size={[4.4, 1.8, 4.4]}
				kind="dish"
				color={ivory}
				tilt={0.72}
			/>
			<Shape at={[-1, 14.2, -39]} size={[0.13, 4, 0.13]} tilt={0.72} />
			<Shape at={[3.6, 13, -39]} size={[0.13, 8, 0.13]} color={rust} />
		</>
	);
}
const poses = [
	[0, 4, 8, -13, 5, -32, 42],
	[0, 1.8, 0, 0, 4, -31, 57],
	[0, 1.7, -23, 0, 2, -34, 58],
	[0, 1.55, -31, -0.8, 1.3, -34, 52],
];
function Rig({ still, fail }: Props) {
	const gl = useThree((s) => s.gl);
	const t = useRef(0),
		offset = useRef([0, 0]);
	useEffect(() => {
		offset.current = [0, 0];
		const el = gl.domElement;
		let x = 0,
			y = 0,
			drag = false,
			active = false;
		function down(e: PointerEvent) {
			active = true;
			drag = false;
			x = e.clientX;
			y = e.clientY;
			el.setPointerCapture(e.pointerId);
		}
		function move(e: PointerEvent) {
			if (!active || useTrip.getState().place === "crossing") return;
			if (!drag && Math.hypot(e.clientX - x, e.clientY - y) < 6) return;
			drag = true;
			const a = offset.current;
			a[0] = MathUtils.clamp(a[0] + (e.clientX - x) * 0.003, -0.45, 0.45);
			a[1] = MathUtils.clamp(a[1] + (e.clientY - y) * 0.003, -0.25, 0.25);
			x = e.clientX;
			y = e.clientY;
		}
		el.onpointerdown = down;
		el.onpointermove = move;
		el.onpointerup = el.onpointercancel = () => {
			active = false;
		};
		return () => {
			el.onpointerdown =
				el.onpointermove =
				el.onpointerup =
				el.onpointercancel =
					null;
		};
	}, [gl.domElement]);
	useEffect(
		() =>
			useTrip.subscribe((s, p) => {
				if (s.serial !== p.serial) offset.current = [0, 0];
			}),
		[],
	);
	useEffect(() => {
		const el = gl.domElement;
		el.addEventListener("webglcontextlost", fail);
		return () => el.removeEventListener("webglcontextlost", fail);
	}, [gl, fail]);
	useFrame(({ camera, clock }, dt) => {
		if (!(camera instanceof PerspectiveCamera)) return;
		const { place } = useTrip.getState();
		if (place === "crossing") {
			offset.current = [0, 0];
			t.current = Math.min(1, t.current + Math.min(dt, 0.1) / 4);
			if (t.current === 1) go("skip");
		} else t.current = place === "ridge" ? 0 : 1;
		const u = t.current * t.current * (3 - 2 * t.current);
		const i = u < 0.2 ? 0 : u < 0.78 ? 1 : 2;
		const a = [0, 0.2, 0.78, 1];
		const k = (u - a[i]) / (a[i + 1] - a[i]);
		const [x, y, z, l, h, d, f] = poses[i].map((v, j) =>
			MathUtils.lerp(v, poses[i + 1][j], k),
		);
		const phone = camera.aspect < 0.95;
		camera.position.set(x, y, z);
		camera.fov = f + (phone ? 14 : 0);
		camera.updateProjectionMatrix();
		camera.lookAt(
			new Vector3(phone ? l * 0.1 : l, phone ? h - 6 * (1 - u) : h, d),
		);
		camera.rotateY(
			offset.current[0] +
				(still ? 0 : 0.005 * Math.sin(clock.elapsedTime * 0.6)),
		);
		camera.rotateX(offset.current[1]);
	});
	return null;
}
export default function World(props: Props) {
	if (!supported) throw Error();
	return (
		<Canvas
			dpr={[1, 1.5]}
			camera={{ near: 0.05, far: 180 }}
			onCreated={props.ready}
		>
			<Terrain />
			<Rig {...props} />
		</Canvas>
	);
}
const supported = Boolean(
	document.createElement("canvas").getContext("webgl2"),
);
