import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as T from "three";
import { craft, facility } from "./hardware";
import { gap, planet } from "./planets";
import { useTrip, settle } from "./navigation";
type Props = { still: boolean; ready: () => void; fail: () => void };
function build(maps: T.Texture[]) {
	const root = new T.Group(),
		ship = craft();
	const planets = maps.length
		? Array.from({ length: 7 }, (_, i) => planet(i, maps))
		: [];
	const docks = Array.from({ length: 6 }, (_, i) => facility(i + 1));
	for (const p of planets) root.add(p.body);
	for (const dock of docks) root.add(dock);
	root.add(ship);
	const c = document.createElement("canvas");
	c.width = c.height = 128;
	const ctx = c.getContext("2d")!,
		g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
	for (const [v, color] of [
		[0, "#ffffff"],
		[0.08, "#ffffffee"],
		[0.23, "#ffffff55"],
		[0.6, "#ffffff0e"],
		[1, "#ffffff00"],
	] as const)
		g.addColorStop(v, color);
	ctx.fillStyle = g;
	ctx.fillRect(0, 0, 128, 128);
	const glow = new T.CanvasTexture(c);
	function lamp(
		parent: T.Object3D,
		x: number,
		y: number,
		z: number,
		size: number,
		color: number,
	) {
		const sprite = new T.Sprite(
			new T.SpriteMaterial({
				map: glow,
				color,
				transparent: true,
				depthWrite: false,
				blending: T.AdditiveBlending,
			}),
		);
		sprite.position.set(x, y, z);
		sprite.scale.setScalar(size);
		parent.add(sprite);
		return sprite;
	}
	const jets = [-1, 1].map((side) =>
		lamp(ship, side * 0.58, 0, 1.76, 2.1, 0x5ecaff),
	);
	docks.forEach((d) => {
		lamp(d, 0, 0, 2.5, 0.58, 0xff6633);
		lamp(d, 0, 1.8, 0.22, 0.42, 0x89deff);
	});
	const sun = lamp(root, 3.85, 6.7, -8, 12, 0xffbe83);
	lamp(sun, 0, 0, 0, 0.19, 0xfff3d5);
	let seed = 71;
	const rand = () => {
		seed = (seed * 16807) % 2147483647;
		return seed / 2147483647;
	};
	function field(count: number, size: number, near: boolean) {
		const geom = new T.BufferGeometry(),
			pos = [],
			color = [];
		for (let i = 0; i < count; i++) {
			const x = rand() - 0.5,
				y = rand() - 0.5;
			pos.push(
				x * (near ? 540 : 410) + (near ? 202 : 0),
				y * (near ? 44 : 215),
				near ? rand() * 43 - 11 : -70 - rand() * 110,
			);
			const k = rand() ** 4 * 0.85 + 0.12;
			color.push(k * (0.59 + rand() * 0.6), k * 0.83, k);
		}
		geom.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
		geom.setAttribute("color", new T.Float32BufferAttribute(color, 3));
		const cloud = new T.Points(
			geom,
			new T.PointsMaterial({
				vertexColors: true,
				size,
				sizeAttenuation: near,
				map: near ? glow : null,
				transparent: true,
				opacity: near ? 0.58 : 0.95,
				depthWrite: false,
				blending: T.AdditiveBlending,
			}),
		);
		root.add(cloud);
		return cloud;
	}
	const stars = field(25000, 1.46, false),
		dust = field(5400, 0.032, true);
	const belt = new T.InstancedMesh(
		new T.DodecahedronGeometry(1),
		new T.MeshStandardMaterial({ color: 0x776b64, flatShading: true }),
		880,
	);
	const o = new T.Object3D();
	for (let i = 0; i < belt.count; i++) {
		const a = rand() * Math.PI * 2,
			r = 12 + rand() * 6;
		o.position.set(Math.cos(a) * r, (rand() - 0.5) * 1.7, Math.sin(a) * r);
		o.rotation.set(rand() * 6, rand() * 6, rand() * 6);
		o.scale.setScalar(0.022 + rand() ** 6 * 0.34);
		o.scale.x *= 1.8;
		o.updateMatrix();
		belt.setMatrixAt(i, o.matrix);
	}
	belt.position.set(4 * gap + 10, -6, -10);
	belt.rotation.z = 0.38;
	root.add(belt);
	// Transparent wisps share the distant star field's parallax.
	const wisps = new T.Group();
	for (let i = 0; i < 160; i++) {
		const x = rand() * 315 - 140,
			y = 0.29 * x + Math.sin(x * 0.064) * 8 + rand() * 19 - 10;
		const fog = lamp(
			wisps,
			x,
			y,
			-117 - rand() * 38,
			23 + rand() * 61,
			i % 4 === 0 ? 0xff9472 : 0x6294d6,
		);
		fog.material.opacity = 0.028 + rand() * 0.063;
		fog.material.rotation = 0.32;
		fog.scale.y *= 0.55;
	}
	stars.add(wisps);
	return { root, ship, stars, dust, planets, docks, jets, belt, glow };
}
function Orbit({ still, ready, fail }: Props) {
	const maps = useLoader(T.TextureLoader, [
		"./earth_day_4096.jpg",
		"./earth_night_4096.jpg",
		"./earth_bump_roughness_clouds_4096.jpg",
		"./moon_1024.jpg",
	]);
	const scene = useMemo(() => build(maps), [maps]);
	const gl = useThree((s) => s.gl);
	const state = useRef({
		id: -1,
		from: 0,
		x: 0,
		u: 1,
		time: 0,
		guide: false,
		dx: 0,
		dy: 0,
	});
	useEffect(() => {
		ready();
		gl.domElement.addEventListener("webglcontextlost", fail);
		return () => gl.domElement.removeEventListener("webglcontextlost", fail);
	}, [gl, ready, fail]);
	useEffect(
		() => () => {
			scene.root.traverse((o) => {
				if (
					o instanceof T.Mesh ||
					o instanceof T.Points ||
					o instanceof T.Sprite
				) {
					if (!(o instanceof T.Sprite)) o.geometry.dispose();
					o.material.dispose();
					if (o instanceof T.InstancedMesh) o.dispose();
				}
			});
			scene.glow.dispose();
		},
		[scene],
	);
	useFrame(({ camera, pointer }, delta) => {
		if (!(camera instanceof T.PerspectiveCamera)) return;
		const s = state.current,
			{ room, intro } = useTrip.getState(),
			id = room + 1,
			dt = Math.min(0.1, delta);
		if (id !== s.id) {
			s.from = s.x;
			s.u = s.id < 0 ? 1 : 0;
			s.id = id;
			s.guide = intro;
		}
		s.u =
			still || (s.guide && !intro)
				? 1
				: Math.min(1, s.u + dt / (s.guide ? 3.65 : 1.18));
		if (intro && s.u === 1) settle();
		if (!still) s.time += dt;
		const t = s.time,
			u = T.MathUtils.smootherstep(s.u, 0, 1),
			arc = Math.sin(u * Math.PI),
			dir = Math.sign(id * gap - s.from);
		s.x = T.MathUtils.lerp(s.from, id * gap, u);
		const phone = camera.aspect < 0.9,
			w = Math.min(camera.aspect, 1.88);
		s.dx = T.MathUtils.damp(s.dx, still ? 0 : pointer.x, 3, dt);
		s.dy = T.MathUtils.damp(s.dy, still ? 0 : pointer.y, 3, dt);
		const base = s.x + (phone ? 6.4 : 0);
		camera.position.set(
			base + s.dx * 0.34,
			(phone ? -3 : 0) + s.dy * 0.22 + arc * 5,
			13 + arc * 14,
		);
		camera.lookAt(base + arc * dir * 9, (phone ? -3 : 0) + arc * 1.8, -5);
		camera.rotateZ(-dir * arc * 0.095);
		camera.fov = 44 + arc * 16;
		camera.updateProjectionMatrix();
		const { stars, ship, dust, planets, docks, jets, belt } = scene;
		stars.position.x = s.x * 0.91;
		dust.material.opacity = 0.48 + 0.48 * arc;
		dust.material.size = 0.048 + 0.098 * arc;
		dust.position.y = 0.45 * Math.sin(t * 0.28);
		belt.rotation.y = t * 0.018;
		planets.forEach(({ body, uniforms }, j) => {
			body.visible = Math.abs(s.x - j * gap) < 65;
			uniforms.t.value = t;
		});
		docks.forEach((d, j) => {
			d.visible = Math.abs(s.x - gap * (j + 1)) < 52;
			d.position.set(
				(j + 1) * gap + (phone ? 6.5 : w * 2.35),
				phone ? -0.35 : 0.25,
				-0.4,
			);
			d.rotation.z = 0.28 + j * 0.68 + t * 0.051;
			d.rotation.y = (j === 5 ? -0.93 : -0.61) + 0.18 * Math.sin(t * 0.25 + j);
			d.scale.setScalar(phone ? 0.52 : 1);
		});
		const home = Math.max(0, 1 - s.x / 38);
		ship.position.set(
			base +
				(phone ? 0 : w * 1.78) * (1 - arc) +
				arc * (dir * 2.7 + s.dx * (phone ? 0.8 : 2.9)),
			(phone ? -0.8 : -1.76 + home * 0.94) +
				arc * (3.8 + s.dy * 2) +
				0.067 * Math.sin(t * 0.7),
			5.5 + arc * 12,
		);
		ship.rotation.set(
			0.36 + Math.sin(t * 0.45) * 0.06,
			-0.68 + arc * (0.68 - dir * 0.95) + s.dx * 0.14,
			0.32 - dir * arc * 0.65 - arc * s.dx * 0.48 + s.dy * 0.12,
		);
		ship.scale.setScalar(
			(phone ? 0.15 : 0.25) + home * (phone ? 0.12 : 0.34) + arc * 0.42,
		);
		for (const j of jets) {
			j.scale.setScalar(2.15 + arc * 3.8 + 0.1 * Math.sin(t * 24));
		}
	});
	return (
		<>
			<ambientLight intensity={0.45} color="#adc8ff" />
			<directionalLight
				position={[-6, 7, -3]}
				intensity={4.6}
				color="#ffe3bf"
			/>
			<directionalLight position={[5, 1, 2]} color="#89bcff" intensity={1.6} />
			<primitive object={scene.root} />
		</>
	);
}
export default function World(props: Props) {
	if (!supported) throw Error("WebGL unavailable");
	return (
		<Canvas dpr={[1, 1.5]} camera={{ near: 0.08, far: 310 }}>
			<Orbit {...props} />
		</Canvas>
	);
}
const supported = !!document.createElement("canvas").getContext("webgl2");
