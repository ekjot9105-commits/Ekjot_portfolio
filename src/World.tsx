import { Passage } from "./Passage";
import Gallery from "./Gallery";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Suspense, useEffect, useRef } from "react";
import { Vector3, PerspectiveCamera, MathUtils } from "three";
import { go, useTrip } from "./navigation";
type Props = { still: boolean; ready: () => void; fail: () => void };
import { useMemo } from "react";
import { useLoader } from "@react-three/fiber";
import {
	BackSide,
	SphereGeometry,
	Object3D,
	TextureLoader,
	SRGBColorSpace,
	MirroredRepeatWrapping,
} from "three";
import { landscape } from "./landscape";
function Terrain({
	still,
	progress,
}: {
	still: boolean;
	progress: { current: number };
}) {
	const sky = useLoader(TextureLoader, "./alpine.png");
	sky.colorSpace = SRGBColorSpace;
	sky.wrapS = MirroredRepeatWrapping;
	sky.repeat.set(2.6, 1);
	sky.offset.set(-0.8, 0);
	const target = useMemo(() => {
		const o = new Object3D();
		o.position.z = -19;
		return o;
	}, []);
	const dome = useMemo(() => {
		const g = new SphereGeometry(390, 128, 128),
			uv = g.attributes.uv;
		for (let i = 0; i < uv.count; i++) {
			const v = uv.getY(i) - 0.5;
			uv.setY(
				i,
				v > 0
					? 0.57 + 0.43 * Math.tanh(5.3 * v)
					: 0.57 + 0.57 * Math.tanh(3.5 * v),
			);
		}
		return g;
	}, []);
	const [stone, trees] = useLoader(TextureLoader, [
		"./stone.webp",
		"./trees.webp",
	]);
	stone.colorSpace = trees.colorSpace = SRGBColorSpace;
	const valley = useLoader(TextureLoader, "./valley.webp");
	valley.colorSpace = SRGBColorSpace;
	const scene = useMemo(() => landscape(stone, trees), [stone, trees]);
	useFrame(({ clock }) => {
		if (useTrip.getState().place === "station") return;
		const opening = MathUtils.smoothstep(progress.current, 0.716, 0.882);
		scene.doors[0].position.x = -1.09 * opening;
		scene.doors[1].position.x = 1.09 * opening;
		scene.weather(still ? 0 : clock.elapsedTime);
		scene.haze.position.x = still ? 0 : Math.sin(clock.elapsedTime * 0.042) * 9;
		scene.wind.value = still ? 0 : clock.elapsedTime * 1.7;
		scene.dish.rotation.y = still
			? 0
			: 0.47 + 0.32 * Math.sin(clock.elapsedTime * 0.28);
		scene.beacon.visible = still || clock.elapsedTime % 2 < 0.58;
	});
	return (
		<>
			<mesh rotation-y={1.99} geometry={dome}>
				<meshBasicMaterial map={sky} side={BackSide} fog={false} />
			</mesh>
			<hemisphereLight intensity={1.45} color="#ffefdf" groundColor="#779bad" />
			<directionalLight
				castShadow
				target={target}
				shadow-mapSize={[2048, 2048]}
				shadow-camera-left={-28}
				shadow-camera-right={28}
				shadow-camera-top={24}
				shadow-camera-bottom={-24}
				shadow-camera-far={100}
				shadow-normalBias={0.026}
				shadow-bias={-0.00012}
				position={[41, 27, -7]}
				intensity={3.15}
				color="#ffda9c"
			/>
			<primitive object={target} />
			<fog attach="fog" args={["#517384", 36, 320]} />
			<mesh position={[0, 1.19, -33.95]}>
				<planeGeometry args={[4.28, 2.43]} />
				<meshBasicMaterial map={valley} />
			</mesh>
			<primitive object={scene.group} />
		</>
	);
}
const poses = [
	[6, 6, 10, -13.8, 5.4, -32, 44],
	[0, 1.8, 0, 0, 4, -31, 57],
	[0, 1.7, -23, 0, 2, -34, 58],
	[0, 1.55, -31, 0, 1.32, -38, 52],
];
function Rig({
	still,
	fail,
	progress: t,
}: Props & { progress: { current: number } }) {
	const gl = useThree((s) => s.gl);
	const drift = useRef(new Vector3());
	const offset = useRef([0, 0]);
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
	useFrame(({ camera, clock, gl, pointer }, dt) => {
		if (location.search.includes("stats") && gl.info.render.frame % 30 === 0)
			console.info(
				"ridge",
				gl.info.render.calls,
				gl.info.render.triangles,
				gl.info.memory.textures,
				dt * 1000,
			);
		if (!(camera instanceof PerspectiveCamera)) return;
		const { place } = useTrip.getState();
		if (place === "station") {
			t.current = 0;
			return;
		}
		if (place === "crossing") {
			offset.current = [0, 0];
			t.current = Math.min(1, t.current + Math.min(dt, 0.1) / 5.65);
			if (t.current === 1) {
				go("skip", false, true);
				return;
			}
		} else t.current = 0;
		const phase = Math.min(1, t.current / 0.735);
		const u = phase * phase * (3 - 2 * phase);
		const i = u < 0.2 ? 0 : u < 0.78 ? 1 : 2;
		const a = [0, 0.2, 0.78, 1];
		const k = (u - a[i]) / (a[i + 1] - a[i]);
		const [x, y, z, l, h, d, f] = poses[i].map((v, j) =>
			MathUtils.lerp(v, poses[i + 1][j], k),
		);
		const phone = camera.aspect < 0.95;
		const through = MathUtils.smoothstep(t.current, 0.833, 1);
		camera.position.set(
			phone ? x * 0.22 : x,
			y - 0.25 * through,
			z - 2.43 * through,
		);
		camera.fov = f + (phone ? 14 : 0);
		camera.updateProjectionMatrix();
		camera.lookAt(
			new Vector3(phone ? l * 0.015 : l, phone ? h - 7.4 * (1 - u) : h, d),
		);
		const hover = !still && !phone && place === "ridge";
		drift.current.lerp(
			new Vector3(
				hover ? pointer.x * 0.022 : 0,
				hover ? pointer.y * 0.016 : 0,
				0,
			),
			1 - Math.exp(-dt * 4),
		);
		camera.rotateY(
			offset.current[0] -
				(hover ? drift.current.x : 0) +
				(still ? 0 : 0.005 * Math.sin(clock.elapsedTime * 0.6)),
		);
		camera.rotateX(offset.current[1] + (hover ? drift.current.y : 0));
	});
	return null;
}
export default function World(props: Props) {
	const progress = useRef(0),
		loaded = useRef(-1),
		phase = useRef(1);
	const inside = useTrip((s) => s.place === "station");
	if (!supported) throw Error();
	return (
		<Canvas
			gl={{ preserveDrawingBuffer: true }}
			shadows="percentage"
			dpr={[1, 1.5]}
			camera={{ near: 0.06, far: 500 }}
			onCreated={({ gl }) => {
				gl.shadowMap.autoUpdate = false;
				gl.shadowMap.needsUpdate = true;
				props.ready();
			}}
		>
			<group visible={!inside}>
				<Terrain progress={progress} still={props.still} />
			</group>
			{inside && (
				<Suspense fallback={null}>
					<Gallery still={props.still} loaded={loaded} phase={phase} />
				</Suspense>
			)}
			<Passage still={props.still} loaded={loaded} phase={phase} />
			<Rig progress={progress} {...props} />
		</Canvas>
	);
}
const supported = Boolean(
	document.createElement("canvas").getContext("webgl2"),
);
