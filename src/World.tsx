import { mapUrls } from "./maps";
import { flightShot, onRoute, passage } from "./flight";
import { galaxy } from "./galaxy";
import { sound } from "./telemetry";
import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as T from "three";
import { craft, facility, freighter, nozzle } from "./hardware";
import { gap, planet, surfaceNoise } from "./planets";
import { useTrip, settle } from "./navigation";
import { usePilot, type Controls } from "./pilot";
type Props = Controls & {
	opening: number | null;
	exploring: boolean;
	still: boolean;
	ready: () => void;
	fail: () => void;
};
const sunAxis = new T.Vector3(-0.78, 0.53, -0.43).normalize();
const orbitalAxis = new T.Vector3(0.49, 0, -0.88).normalize();
const initialPlane = new T.Vector3(-0.41, 1, 0.09).normalize();
function build(maps: T.Texture[]) {
	// Longitude advances beyond one revolution. Repeat U without wrapping the poles.
	for (const map of maps) {
		map.wrapS = T.RepeatWrapping;
		map.anisotropy = 8;
		map.needsUpdate = true;
	}
	const scratch = {
		plane: new T.Vector3(),
		ray: new T.Vector3(),
		offset: new T.Vector3(),
	};
	const root = new T.Group(),
		ship = craft();
	const volume = surfaceNoise();
	const planets = maps.length
		? Array.from({ length: 7 }, (_, i) => planet(i, maps, volume))
		: [];
	const docks = Array.from({ length: 6 }, (_, i) => facility(i + 1));
	for (const p of planets) root.add(p.body);
	for (const dock of docks) root.add(dock);
	const relay = new T.Group();
	relay.add(
		new T.Mesh(
			new T.BoxGeometry(0.3, 0.25, 0.33),
			new T.MeshStandardMaterial({ color: 0xb39a64 }),
		),
	);
	for (const side of [-1, 1]) {
		const panel = new T.Mesh(
			new T.BoxGeometry(0.74, 0.015, 0.36),
			new T.MeshStandardMaterial({ color: 0x345b9e, metalness: 0.5 }),
		);
		panel.position.x = side * 0.53;
		relay.add(panel);
	}
	const meteor = new T.Group();
	for (let i = 0; i < 6; i++) {
		const tail = new T.Mesh(
			new T.ConeGeometry(0.043, 2 + i * 0.32, 6),
			new T.MeshBasicMaterial({
				color: 0xa6dfff,
				transparent: true,
				depthWrite: false,
				blending: T.AdditiveBlending,
			}),
		);
		tail.rotation.z = -1.08;
		meteor.add(tail);
	}
	root.add(relay, meteor);
	root.add(ship);
	const c = document.createElement("canvas");
	c.width = c.height = 128;
	const ctx = c.getContext("2d");
	if (!ctx) throw new Error("Canvas texture unavailable");
	const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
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
	// A broken band of light, placed in the ship's wake. Different depths
	// give the crossing parallax when the camera banks around the engines.
	const crossing = Array.from({ length: 22 }, (_, i) => {
		const cloud = lamp(root, 0, 0, 0, 1, 0xffffff);
		cloud.scale.set(7 + (i % 5), 2 + (i % 3), 1);
		return cloud;
	});
	const bells = [-1, 1].map((side) => {
		const bell = nozzle();
		bell.position.set(side * 0.8, 0, 1.943);
		ship.add(bell);
		return bell;
	});
	const bounce = new T.PointLight(0x85bbff, 1, 5, 2);
	ship.add(bounce);
	bounce.position.set(0, -1.8, -0.5);
	const jets = [-1, 1].map((side) =>
		lamp(ship, side * 0.8, 0, 2.1, 2.1, 0x5ecaff),
	);
	const plumeClock = { value: 0 };
	const plumes = jets.map((j, i) => {
		const plume = new T.Mesh(
			new T.CylinderGeometry(0.024, 0.172, 1, 28, 1, true)
				.translate(0, 0.5, 0)
				.rotateX(Math.PI / 2),
			new T.ShaderMaterial({
				transparent: true,
				depthWrite: false,
				side: T.DoubleSide,
				blending: T.AdditiveBlending,
				vertexShader: `varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
				uniforms: {
					clock: plumeClock,
					phase: { value: i * 2.7 },
					burn: { value: 0 },
				},
				fragmentShader: `
 varying vec2 v;
 uniform float clock, phase, burn;
 void main(){
   float z = v.y;
   float angle = v.x * 6.2831853;
   float ripple = sin(angle*5. + phase + z*19. - clock*12.);
   float filament = sin(angle*13. - z*32. + clock*17. + phase);
   float cells = pow(.5+.5*cos(z*27. + ripple*.36 - burn*2.), 4.);
   float edge = 1. - smoothstep(.48,1.,z + z*.055*filament);
   float density = edge*(1.-z)*(.36+.4*cells*burn+.09*ripple+.055*filament);
   vec3 plasma = mix(vec3(.13,.24,1.), vec3(.13,.8,1.),1.-z);
   plasma = mix(plasma, vec3(.88,1.,1.), exp(-z*6.)+.18*cells*burn);
   gl_FragColor=vec4(plasma,density);
 }`,
			}),
		);
		plume.position.copy(j.position);
		ship.add(plume);
		return plume;
	});
	docks.forEach((d) => {
		lamp(d, 0, 0, 1.82, 0.66, 0xff6633);
		lamp(d, 0, 0.46, 0.22, 0.51, 0x89deff);
	});
	const sun = lamp(root, 8, 13, -35, 24, 0xffbe83);
	const key = new T.DirectionalLight(0xffe3bf, 4.6);
	const fill = new T.DirectionalLight(0x89bcff, 1.6);
	root.add(key, key.target, fill);
	fill.target = key.target;
	const strobes = [-1, 1].map((side) =>
		lamp(ship, side * 2.31, 0.046, 1.86, 0.32, side < 0 ? 0xff451f : 0x48ffde),
	);
	const attitude = [-1, 1].map((side) =>
		lamp(ship, side * 1.14, 0, 1.29, 0.3, 0x99eaff),
	);
	const visitor = freighter();
	visitor.scale.setScalar(0.24);
	root.add(visitor);
	for (const side of [-1, 1]) lamp(visitor, 0.8 * side, 0, 2.48, 2.6, 0x86cfff);
	const comet = lamp(root, 0, 0, -65, 2.5, 0xbbecff);
	for (let k = 1; k <= 32; k++) {
		const tail = lamp(
			comet,
			-k * 0.21,
			k * 0.047,
			0,
			0.42 + k * 0.026,
			0x79bfff,
		);
		tail.material.opacity = 0.38 * (1 - k / 33) ** 2;
	}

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
			if (near) pos.push(x * 540 + 202, y * 44, rand() * 43 - 11);
			else {
				const theta = x * 2 * Math.PI,
					latitude = y * 1.68,
					r = 153 * Math.cos(latitude);
				pos.push(
					r * Math.sin(theta),
					153 * Math.sin(latitude),
					-r * Math.cos(theta),
				);
			}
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
				opacity: near ? 0.58 : 0.73,
				depthWrite: false,
				blending: T.AdditiveBlending,
			}),
		);
		root.add(cloud);
		return cloud;
	}
	const stars = field(36000, 1.19, false),
		dust = field(5400, 0.032, true);
	// Deflect only nearby dust in projected space, fading out with distance.
	const swirl = { value: 0 };
	const hover = { value: new T.Vector3(2, 2, 1) };
	dust.material.onBeforeCompile = (shader) => {
		shader.uniforms.hover = hover;
		shader.uniforms.swirl = swirl;
		shader.vertexShader =
			"uniform vec3 hover; uniform float swirl;\n" +
			shader.vertexShader.replace(
				"#include <project_vertex>",
				`
 #include <project_vertex>
 vec2 d=gl_Position.xy/max(.01,gl_Position.w)-hover.xy;
 d.x*=hover.z;
 float falloff=exp(-dot(d,d)*12.)*smoothstep(-24.,0.,mvPosition.z);
 vec2 current = d*.72 + vec2(-d.y,d.x)*swirl;
 gl_Position.xy+=vec2(current.x/hover.z,current.y)*falloff*gl_Position.w;
 `,
			);
	};
	// Short exposure trails along the travel axis, in world coordinates.
	const streakGeo = new T.BufferGeometry();
	const coords = [],
		shades = [];
	for (let i = 0; i < 4200; i++) {
		const x = rand() * 515 - 55,
			y = rand() * 27 - 11,
			z = rand() * 35 - 13;
		coords.push(x, y, z, x + 0.05 + rand() * 0.46, y, z);
		shades.push(0.06, 0.08, 0.13, 0.48, 0.7, 1);
	}
	streakGeo.setAttribute("position", new T.Float32BufferAttribute(coords, 3));
	streakGeo.setAttribute("color", new T.Float32BufferAttribute(shades, 3));
	const trails = new T.LineSegments(
		streakGeo,
		new T.LineBasicMaterial({
			transparent: true,
			depthWrite: false,
			vertexColors: true,
			blending: T.AdditiveBlending,
		}),
	);
	root.add(trails);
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
	// Fragments sit beside the travel corridor, leaving the centre clear.
	const debris = new T.InstancedMesh(
		new T.IcosahedronGeometry(1, 0),
		new T.MeshStandardMaterial({
			roughness: 0.64,
			metalness: 0.12,
			transparent: true,
			depthWrite: false,
		}),
		180,
	);
	for (let k = 0; k < debris.count; k++) {
		const a = k * 2.4,
			radius = 4.8 + (k % 11) * 0.66;
		o.position.set(
			((k * 17) % 43) - 21,
			Math.cos(a) * radius,
			Math.sin(a) * radius,
		);
		o.rotation.set(a, k * 0.71, k * 0.13);
		const scale = 0.03 + 0.28 * Math.sin(k * 1.25) ** 8;
		o.scale.set(scale, scale * 0.63, scale * 1.6);
		o.updateMatrix();
		debris.setMatrixAt(k, o.matrix);
	}
	root.add(debris);
	const { sky, noise, veil, islands, eclipse, update } = galaxy(rand);

	stars.add(sky, islands, eclipse);
	root.add(veil);
	stars.renderOrder = -5;
	// A denser belt follows the same inclined plane as the galactic dust.
	const cluster = field(21000, 0.94, false);
	const points = cluster.geometry.getAttribute("position");
	for (let i = 0; i < points.count; i++) {
		const a = rand() * Math.PI * 2,
			x = Math.sin(a),
			z = Math.cos(a);
		const y = 0.41 * x - 0.09 * z + (rand() + rand() + rand() - 1.5) * 0.19;
		const scale = 152 / Math.hypot(1, y);
		points.setXYZ(i, x * scale, y * scale, z * scale);
	}
	cluster.renderOrder = -5;
	stars.add(cluster);
	const haze = lamp(root, 0, 0, -25, 23, 0x518bea);
	haze.material.opacity = 0.16;
	const glints = Array.from({ length: 92 }, () =>
		lamp(
			stars,
			rand() * 170 - 85,
			rand() * 102 - 51,
			-92,
			rand() * 1.3 + 0.36,
			rand() > 0.3 ? 0xcdeaff : 0xffcb98,
		),
	);
	return {
		sky,
		veil,
		islands,
		eclipse,
		debris,
		volume,
		cluster,
		update,
		crossing,
		bells,
		bounce,
		sun,
		key,
		visitor,
		comet,
		strobes,
		attitude,
		relay,
		meteor,

		swirl,
		hover,
		trails,
		scratch,
		root,
		ship,
		stars,
		haze,
		noise,
		glints,
		plumeClock,
		fill,
		plumes,
		dust,
		planets,
		docks,
		jets,
		belt,
		glow,
	};
}
function Orbit({
	opening,
	exploring,
	still,
	ready,
	fail,
	mode,
	change,
}: Props) {
	const maps = useLoader(T.TextureLoader, mapUrls);
	const scene = useMemo(() => build(maps), [maps]);
	const gl = useThree((s) => s.gl);
	const state = useRef({
		id: -1,
		focus: 0,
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
					o instanceof T.LineSegments ||
					o instanceof T.Points ||
					o instanceof T.Sprite
				) {
					if (!(o instanceof T.Sprite)) o.geometry.dispose();
					o.material.dispose();
					if (o instanceof T.InstancedMesh) o.dispose();
				}
			});
			scene.glow.dispose();
			scene.noise.dispose();
			scene.volume.dispose();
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
				: Math.min(1, s.u + dt / (s.guide ? 4.65 : 0.48));
		if (intro && s.u === 1) settle();
		if (!still) s.time += dt;
		const t = s.time,
			u = T.MathUtils.smootherstep(s.u, 0, 1),
			arc = Math.sin(Math.PI * s.u) ** 2,
			dir = Math.sign(id * gap - s.from);
		s.x = T.MathUtils.lerp(s.from, id * gap, u);
		const phone = camera.aspect < 0.9,
			w = Math.min(camera.aspect, 1.88);
		s.dx = T.MathUtils.damp(s.dx, still ? 0 : pointer.x, 3, dt);
		s.dy = T.MathUtils.damp(s.dy, still ? 0 : pointer.y, 3, dt);
		s.focus = still
			? Number(exploring)
			: T.MathUtils.damp(s.focus, Number(exploring), 5, dt);
		const base = s.x + (phone ? 6.4 : 0);
		// Lead the turn, follow the burn, then counter-bank on insertion.
		const turn =
			T.MathUtils.smootherstep(s.u, 0, 0.36) *
			(1 - T.MathUtils.smootherstep(s.u, 0.61, 1));
		const bank = Math.sin(s.u * Math.PI * 2) * Math.sin(s.u * Math.PI);
		// Follow the nose through a curved climb, then widen into the destination orbit.
		const heading =
			T.MathUtils.smootherstep(s.u, 0, 0.43) *
			(1 - T.MathUtils.smootherstep(s.u, 0.55, 1));
		const shot = flightShot(id, s.u, s.guide);
		const jumping = Math.abs(id - s.from / gap) > 1.1 && s.u < 1;
		const nose = dir * heading * (s.guide ? 1.08 : 0.29);
		const yaw = nose + dir * shot.side;
		const coast = jumping ? arc * arc : 0;
		const blackout = coast || (id === 6 && s.guide ? arc ** 3 * 0.72 : 0);
		sound.power = still
			? 0.06
			: 0.06 + 0.88 * arc * (id === 6 ? 1 - 0.75 * u : 1);
		// Approach from above the rings, below the sun, or along the debris belt.
		const arrival = s.guide
			? T.MathUtils.smootherstep(s.u, 0.42, 0.73) *
				(1 - T.MathUtils.smootherstep(s.u, 0.73, 1))
			: 0;
		const lift = [0.7, 1.7, -2.6, -3.4, -5.6, 3.8, -1.9][id] * arrival;
		const sweep = [0, -1.4, 1.7, -0.65, 1.25, -2.1, 2.4][id] * arrival;
		const climb = arc * (s.guide ? 2.1 : 0.45) + lift;

		const home = 1 - T.MathUtils.smoothstep(s.x, 0, 26);
		const idleX = phone ? 0 : w * (1.99 - 0.21 * home);
		const idleY = phone ? -0.8 : -1.52 + home * 0.7;
		const shipX =
			base + sweep + idleX * (1 - turn) + turn * s.dx * (phone ? 0.6 : 2.3);
		const shipY =
			idleY * (1 - turn) +
			turn * (1.65 + climb + s.dy * 0.45) +
			0.066 * Math.sin(t * 0.69);
		const shipZ =
			5.5 + arc * 4 + dir * bank * 1.6 - arrival * [1, 3, 6, 2, 9, 5, 4][id];
		// Wall time prevents a slow renderer from extending the intro. All
		// offsets converge on the ordinary Earth camera before controls take over.
		const elapsed =
			opening === null ? 2.8 : (performance.now() - opening) / 1000;
		const reveal = 1 - T.MathUtils.smootherstep(elapsed, 0, 2.8);
		const ignition =
			T.MathUtils.smootherstep(elapsed, 0.3, 0.89) *
			(1 - T.MathUtils.smootherstep(elapsed, 0.89, 2.5));
		const range = 7.5 + arc * 2 + shot.range + reveal * 3.4;
		const drift = still ? 0 : Math.sin(t * 0.29);
		camera.position.set(
			base +
				turn * (shipX - base) -
				range * Math.sin(yaw) +
				s.dx * 0.052 +
				drift * 0.065 -
				reveal * (phone ? 1.4 : 3.2),
			(phone ? -3 + 2.5 * s.focus : 0) * (1 - turn) +
				turn * (shipY + 1.85 + shot.height) +
				s.dy * 0.036,
			shipZ + range * Math.cos(yaw),
		);
		camera.lookAt(
			base + turn * (shipX - base + (s.guide ? 5 * Math.sin(yaw) : dir * 0.8)),
			(phone ? -3 + 2.5 * s.focus : 0) * (1 - turn) + turn * (shipY - 0.08),
			-5 + turn * (shipZ + 5 - 5 * Math.cos(yaw)),
		);
		camera.rotateZ(
			0.065 * reveal - dir * bank * 0.117 + sweep * 0.055 + dir * shot.roll,
		);
		camera.fov = 44 + arc * (s.guide ? 5 : 4) + shot.lens + coast * 9;
		camera.updateProjectionMatrix();
		const { stars, ship, dust, planets, docks, jets, belt } = scene;
		scene.swirl.value = still
			? 0
			: (exploring ? 0.69 : 0.22) * Math.sin(t * 1.7) * (1 - arc);
		scene.hover.value.set(still ? 3 : s.dx, still ? 3 : s.dy, camera.aspect);
		scene.relay.position.set(
			base + Math.sin(t * 0.18 + s.x / gap) * 8,
			2.4 + Math.cos(t * 0.18 + s.x / gap) * 2.5,
			-3,
		);
		scene.relay.rotation.set(t * 0.17, t * 0.16, 0.48);
		scene.meteor.children.forEach((tail, i) => {
			const age = (((t + 13) % 19) - i * 0.19) * 0.68;
			tail.visible = !still && age > 0 && age < 1;
			tail.position.set(
				base + 19 - age * 39,
				11 - age * 17 + Math.sin(i * 14) * 2,
				-17 - i,
			);
			if (tail instanceof T.Mesh)
				tail.material.opacity = 0.74 * Math.sin(Math.PI * age);
		});
		scene.trails.visible = arc > 0.02;
		scene.trails.material.opacity = 0.36 * arc * arc + coast * 0.47;
		const pulse = passage(id, s.u, s.guide);
		if (intro)
			document
				.getElementById("flight-progress")
				?.style.setProperty("--travel", String(s.u));
		const lightColor = [
			0x619fff, 0x82d6ff, 0xff9262, 0xffb35f, 0x8ad9ff, 0xcfbfff, 0x647bff,
		][id];
		scene.crossing.forEach((cloud, i) => {
			cloud.visible = pulse > 0;
			if (!cloud.visible) return;
			const across = (i - 10.5) * 1.35;
			const tilt = id === 5 ? 0.52 : id === 6 ? -0.32 : 0.1;
			cloud.position.set(
				shipX + across,
				shipY + tilt * across + Math.sin(i * 3.7) * (id === 6 ? 3 : 0.55),
				shipZ - 9 + (i % 5) + u * 9,
			);
			cloud.material.rotation = tilt;
			cloud.material.color.setHex(lightColor);
			cloud.material.opacity =
				pulse * (id === 3 ? 0.22 : id === 6 ? 0.18 : 0.095);
		});
		const fragments = scene.debris;
		fragments.visible = s.guide && arc > 0.01 && [2, 4, 5].includes(id);
		if (fragments.visible) {
			fragments.position.set((s.from + id * gap) * 0.5, 3, 9);
			fragments.material.color.setHex(
				id === 2 ? 0x966755 : id === 4 ? 0x8bcbed : 0xddd0ff,
			);
			// Atlas has a shallow ring plane. Kepler and Titan have scattered debris.
			fragments.scale.set(1, id === 5 ? 0.24 : 1, id === 4 ? 1.35 : 1);
			fragments.rotation.z = id === 5 ? -0.23 : 0;
			fragments.material.opacity = arc * arc;
		}
		// Lock the far field to the flight path. The near dust and orbit stay in world space.
		const region = scene.update(s.x / gap, t, s.dx, s.dy, phone);
		stars.position.set(s.x + s.dx * 0.12, s.dy * 0.08, 0);
		const shade = (1 - 0.89 * blackout) * (1 - (id === 4 ? 0.48 : 0) * pulse);
		stars.material.opacity = region.stars * shade;
		scene.sky.material.uniforms.exposure.value = shade * (1 - 0.74 * reveal);
		scene.islands.material.opacity *= shade;
		scene.eclipse.material.uniforms.visibility.value *= shade;
		scene.relay.visible = blackout < 0.1;

		scene.cluster.material.opacity = region.stars * 0.57 * shade;
		const { plane, ray, offset } = scene.scratch;
		plane.set(-region.tilt, 1, region.height).normalize();
		scene.cluster.quaternion.setFromUnitVectors(initialPlane, plane);
		scene.sun.material.opacity = region.sun * shade;
		const core = scene.sun.children[0];
		if (core instanceof T.Sprite) core.material.opacity = region.sun * shade;

		scene.haze.position.set(base + s.dx * 19, s.dy * 13, -23);
		scene.haze.material.opacity = still
			? 0
			: region.stars * (0.083 + 0.014 * Math.sin(t * 0.64));
		scene.glints.forEach((star, i) => {
			star.material.opacity =
				region.stars *
				(0.62 + 0.25 * Math.sin(t * (0.75 + (i % 4) * 0.32) + i * 11));
		});

		dust.material.opacity = 0.48 + 0.48 * arc;
		dust.material.size = 0.048 + 0.098 * arc;
		dust.position.set(
			0.72 * Math.sin(t * 0.24) - s.dx * 0.56,
			0.54 * Math.cos(t * 0.28) - s.dy * 0.41,
			0,
		);
		belt.visible = !jumping || onRoute(4, s.from / gap, id);
		belt.rotation.y = t * 0.018;
		planets.forEach(({ body, uniforms, satellite, r }, j) => {
			if (j === 5) {
				body.position.y = phone ? 3.6 : -1;
				body.position.z = phone ? -26 : -18;
			}
			body.visible =
				Math.abs(s.x - j * gap) < 65 &&
				(!jumping || onRoute(j, s.from / gap, id));
			if (!body.visible) return;
			uniforms.t.value = t;
			if (j === 5) {
				const debris = body.getObjectByName("ring ice");
				if (debris) {
					debris.rotation.z = t * 0.012;
					debris.visible = Math.abs(s.x - j * gap) < 22;
				}
			}
			const a = t * 0.093 + j * 1.7 - 0.44;
			uniforms.occluder.value
				.copy(sunAxis)
				.multiplyScalar(1.52 * Math.cos(a))
				.addScaledVector(orbitalAxis, 1.52 * Math.sin(a));
			satellite.position.copy(uniforms.occluder.value).multiplyScalar(r);
			satellite.rotation.y = t * 0.1;
		});
		docks.forEach((d, j) => {
			d.visible =
				Math.abs(s.x - gap * (j + 1)) < 52 &&
				(!jumping || onRoute(j + 1, s.from / gap, id));
			if (!d.visible) return;
			d.position.set(
				(j + 1) * gap + (phone ? 5.15 : w * (j === 4 ? 1.93 : 2.8)),
				phone ? 0.61 : [2.35, 2.12, -0.48, 2.4, 2.65, 2.3][j],
				-0.4,
			);
			d.rotation.z = 0.28 + j * 0.68 + t * 0.051;
			d.rotation.y = (j === 5 ? -0.93 : -0.61) + 0.18 * Math.sin(t * 0.25 + j);
			d.scale.setScalar(
				phone
					? 0.23
					: Math.min(1, w * 0.82) * [0.52, 0.48, 0.48, 0.52, 0.49, 0.53][j],
			);
			d.children[0].scale.setScalar(
				0.38 + 0.68 * Math.pow(Math.max(0, Math.cos(t * 3 + j)), 16),
			);
		});
		ship.position.set(shipX, shipY, shipZ);
		ship.rotation.order = "YXZ";
		ship.rotation.set(
			0.36 - turn * 0.32 + 0.048 * Math.sin(t * 0.55),
			-0.83 * (1 - turn) - nose * 1.27 + s.dx * 0.032,
			0.24 * (1 - turn) -
				dir * bank * (s.guide ? 0.65 : 0.26) -
				turn * s.dx * 0.14 +
				s.dy * 0.028,
		);
		ship.scale.setScalar(
			(phone ? 0.135 : 0.219) +
				home * (phone ? 0.109 : 0.31) +
				turn * (phone ? 0.21 : 0.36),
		);
		// Compute penumbra against the ship-to-sun ray independently of the camera.
		const { sun, key, visitor, comet } = scene;
		sun.position.set(
			base + 8 + Math.sin(t * 0.046) * 9,
			13 + Math.sin(t * 0.08) * 6,
			-35,
		);
		ray.subVectors(sun.position, ship.position).normalize();
		let exposure = 1;

		for (const { body, r } of planets) {
			if (!body.visible) continue;
			offset.subVectors(body.position, ship.position);
			const along = offset.dot(ray);
			if (along > 0)
				exposure = Math.min(
					exposure,
					T.MathUtils.smoothstep(
						offset.addScaledVector(ray, -along).length(),
						r * 0.9,
						r * 1.12,
					),
				);
		}
		const solar = id === 3 && s.guide ? arrival : 0;
		const flare = still
			? 0
			: Math.pow(Math.max(0, Math.cos(t * 0.151 - 2.4)), 48);
		sun.scale.setScalar(24 + flare * 14 + solar * 24);
		key.target.position.copy(ship.position);
		key.position.copy(sun.position);
		key.intensity =
			(1 + solar * 1.4) *
			(1 - 0.68 * blackout) *
			(0.52 + exposure * 4.1) *
			(1 + flare * 0.27);
		const pass = (t + 16) % 47;
		visitor.visible = blackout < 0.1 && !still && pass < 12;
		visitor.position.set(base - 24 + pass * 4, 6 - pass * 0.53, -15);
		visitor.rotation.set(0.21, -1.53, 0.44);
		const age = (t + 51) % 61;
		comet.visible = !still && age < 9;
		comet.position.set(base - 73 + age * 17, 26 - age * 4, -65);
		scene.strobes.forEach(
			(light, i) =>
				void light.scale.setScalar(
					0.29 + 0.52 * Math.pow(Math.max(0, Math.cos(t * 4 + i * 0.35)), 30),
				),
		);
		scene.attitude.forEach(
			(light, i) =>
				void light.scale.setScalar(
					0.025 + Math.max(0, (i ? 1 : -1) * bank * dir) * 1.25,
				),
		);
		const thrust =
			0.12 +
			ignition * 0.85 +
			arc * (1.33 - 0.84 * u) +
			0.34 * Math.sin(Math.PI * T.MathUtils.clamp(s.u / 0.36, 0, 1)) ** 2;
		// Blend reflected light between the actual departure and arrival worlds.
		const source = planets[Math.round(s.from / gap)];
		const destination = planets[id];
		const tint = scene.bounce.color
			.copy(source.uniforms.hue.value)
			.lerp(destination.uniforms.hue.value, u);
		scene.fill.color.setHex(0xb6d4ff).lerp(tint, 0.38 * (1 - arc));
		scene.fill.intensity = (1.5 + 0.55 * (1 - exposure)) * (1 - 0.6 * blackout);
		scene.fill.position.copy(ship.position);
		offset
			.copy(source.body.position)
			.lerp(destination.body.position, u)
			.sub(ship.position)
			.normalize();
		scene.fill.position.addScaledVector(offset, 2.3);
		scene.fill.position.x += 4;
		scene.fill.position.y += 1;
		scene.fill.position.z += 3.8;
		// Inverse square attenuation must follow the scale of the ship.
		scene.bounce.intensity =
			ship.scale.x ** 2 * (6 + 4 * (1 - exposure)) * (1 - 0.8 * arc);
		scene.plumeClock.value = t;
		scene.plumes.forEach((p, i) => {
			const bell = scene.bells[i];
			const burn = Math.min(1, thrust);
			p.material.uniforms.burn.value = burn;
			bell.rotation.set(0.095 * bank * (i ? 1 : -1), -0.14 * dir * bank, 0);
			p.rotation.copy(bell.rotation);
			bell.material.emissive.setRGB(
				0.018 * thrust,
				0.085 * thrust,
				0.14 * thrust,
			);
			p.scale.z =
				thrust *
				(2.7 +
					0.09 * Math.sin(t * 27 + i * 2.7) +
					0.065 * Math.sin(t * 15 + i));
		});
		for (const j of jets)
			j.scale.setScalar(1.29 + thrust * 2.36 + 0.057 * Math.sin(t * 22));
	});
	usePilot({ mode, change }, still, scene.ship, scene.docks, scene.planets);
	return (
		<>
			<ambientLight intensity={0.45} color="#adc8ff" />

			<primitive object={scene.root} />
		</>
	);
}
export default function World(props: Props) {
	return (
		<Canvas
			frameloop={props.still ? "demand" : "always"}
			dpr={[1, 1.5]}
			camera={{ near: 0.08, far: 310 }}
		>
			<Orbit {...props} />
		</Canvas>
	);
}
