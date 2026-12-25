import { Air, backgrounds, palette, passage } from "./Passage";
import { settle } from "./navigation";
import * as T from "three";
import { useFrame, useLoader } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { useTrip } from "./navigation";
import { projects } from "./content";
const brass = 0xcc9855,
	black = 0x1d2a29,
	oak = 0x8c4524,
	cream = 0xedd5a2;
function display(index: number) {
	const c = document.createElement("canvas");
	c.width = 960;
	c.height = 540;
	const g = c.getContext("2d");
	if (!g) throw Error();
	g.fillStyle = index === 4 ? "#eed8ab" : "#071d1e";
	g.fillRect(0, 0, 960, 540);
	g.strokeStyle = index === 4 ? "#7c4228" : "#bba16b";
	g.lineWidth = 3;
	g.strokeRect(19, 19, 922, 502);
	g.fillStyle = index === 4 ? "#572e1e" : "#ffca72";
	g.font = "bold 26px monospace";
	g.fillText(
		[
			"01   /   OPTICAL TRACKING",
			"02   /   KNOWLEDGE INDEX",
			"03   /   CLAUSE COMPARISON",
			"04   /   FIELD STATION",
			"05   /   COURSE NOTES",
			"06   /   TRANSMISSION",
		][index],
		60,
		78,
	);
	g.font = "64px Georgia";
	g.fillText(
		index === 4
			? "Machine Learning"
			: index === 5
				? "On air"
				: projects[index].name,
		60,
		171,
	);
	g.strokeStyle = index === 4 ? "#9a542d" : "#7eb7a5";
	if (index < 4) {
		const stages = [
			["Camera", "Track ID", "Alert"],
			["Question", "Passages", "Answer"],
			["Clause A", "Compare", "Clause B"],
			["Ridge", "Station", "Radio"],
		][index];
		g.font = "bold 33px monospace";
		stages.forEach((title, j) => {
			const x = 60 + j * 300;
			g.strokeRect(x, 268, 232, 110);
			g.fillText(title, x + 116 - g.measureText(title).width / 2, 335);
			if (j < 2) g.fillText("\u2192", x + 255, 334);
		});
	} else if (index === 4) {
		g.font = "39px Georgia";
		g.fillText("Supervised learning", 60, 260);
		g.fillText("Neural networks", 60, 326);
		g.fillText("Clustering and recommendation", 60, 392);
	} else
		for (let i = 0; i < 14; i++) {
			g.beginPath();
			for (let j = 0; j < 840; j++) {
				const v =
					Math.sin(j * 0.027 + i * 0.29) * Math.sin(j * 0.007) * 58 +
					Math.cos(j * 0.054 - i * 0.23) * 19;
				g.lineTo(60 + j, 304 + i * 8 + v);
			}
			g.stroke();
		}
	g.font = "24px monospace";
	g.fillText(
		index === 4
			? "SPECIALIZATION    /    COURSERA"
			: "STATION 07     +     THE LAST SIGNAL",
		60,
		480,
	);
	const t = new T.CanvasTexture(c);
	t.colorSpace = T.SRGBColorSpace;
	t.anisotropy = 4;
	return t;
}
function build() {
	const group = new T.Group();
	const cube = new T.BoxGeometry(),
		cylinder = new T.CylinderGeometry(1, 1, 1, 32);
	const batches = new Map<T.BufferGeometry, [T.Matrix4, T.Color][]>();
	let origin = 0;
	function part(
		x: number,
		y: number,
		z: number,
		w: number,
		h: number,
		d: number,
		color = black,
		g: T.BufferGeometry = cube,
		rx = 0,
		rz = 0,
	) {
		const m = new T.Matrix4().compose(
			new T.Vector3(origin + x, y, z),
			new T.Quaternion().setFromEuler(new T.Euler(rx, 0, rz)),
			new T.Vector3(w, h, d),
		);
		const list = batches.get(g) ?? [];
		list.push([m, new T.Color(color)]);
		batches.set(g, list);
	}
	function dial(x: number, y: number, z: number, r: number, color = brass) {
		part(x, y, z, r, 0.075, r, color, cylinder, Math.PI / 2);
		part(
			x,
			y,
			z + 0.044,
			r * 0.74,
			0.03,
			r * 0.74,
			black,
			cylinder,
			Math.PI / 2,
		);
		part(x, y + r * 0.4, z + 0.063, 0.008, r * 0.44, 0.013, cream);
	}
	function panel(i: number, x: number, y: number, z: number, w: number) {
		part(x, y, z - 0.065, w + 0.13, w * 0.5625 + 0.13, 0.115, brass);
		part(x, y, z, w + 0.08, w * 0.5625 + 0.08, 0.075, black);
		const mesh = new T.Mesh(
			new T.PlaneGeometry(w, w * 0.5625),
			new T.MeshBasicMaterial({ map: display(i) }),
		);
		mesh.position.set(origin + x, y, z + 0.04);
		group.add(mesh);
		return mesh;
	}
	function books(x: number, count: number, height: number) {
		for (let j = 0; j < count; j++) {
			const h = height * (0.82 + 0.18 * Math.sin(j * 32));
			part(
				x + j * 0.115,
				h / 2,
				-0.27,
				0.11,
				h,
				0.44,
				[0x833625, 0x295451, 0xc58b39, 0x55332a][j % 4],
			);
			for (const r of [0.11, 0.17, 0.87])
				part(x + j * 0.115, h * r, -0.045, 0.106, 0.012, 0.01, brass);
		}
	}
	function rotor(x: number, y: number, z: number, r: number) {
		const ring = new T.Mesh(
			new T.TorusGeometry(r, 0.018, 12, 64),
			new T.MeshStandardMaterial({ color: brass, metalness: 0.24 }),
		);
		ring.position.set(origin + x, y, z);
		group.add(ring);
		return ring;
	}
	// Continuous cedar counter and steel window bays
	for (let j = 0; j < 6; j++) {
		origin = j * 12;
		for (let k = 0; k < 14; k++)
			part(
				0,
				-0.075,
				-1.09 + k * 0.18,
				11.998,
				0.15,
				0.178,
				[0x764128, 0x273a52, 0x4f382d, 0x4c4935, 0x623724, 0x632d21][j],
			);
		part(0, -0.65, 0.93, 12, 1, 0.14, black);
		part(0, -0.21, 1.02, 12, 0.024, 0.03, brass);
		// Different structural silhouettes frame the approach to each location.
		if (j === 0 || j === 3) {
			for (const side of [-1, 1]) {
				const x = side * (j === 3 ? 2.52 : 2.17);
				part(x, 1.6, -1.58, 0.12, 5, 0.19, oak);
				part(x, 1.6, -1.47, 0.024, 5, 0.023, brass);
				part(
					x * 0.85,
					2.54,
					-1.57,
					0.095,
					1.12,
					0.12,
					oak,
					cube,
					0,
					side * -0.7,
				);
			}
			part(0, 2.83, -1.54, 11, 0.116, 0.19, oak);
		}
		if (j === 1) {
			const scope = rotor(0, 1.9, -2.35, 2.77);
			scope.scale.x = 1.35;
			for (let i = 0; i < 44; i++) {
				const a = (i * Math.PI) / 22;
				part(
					3.74 * Math.sin(a),
					1.9 + 2.77 * Math.cos(a),
					-2.35,
					0.035,
					i % 4 === 0 ? 0.24 : 0.09,
					0.055,
					brass,
					cube,
					0,
					-a,
				);
			}
		}
		if (j === 2) {
			for (const side of [-1, 1])
				for (let i = 0; i < 4; i++) {
					const x = side * (2.13 + i * 0.18);
					part(x, 1.25, -1.96, 0.08, 6, 0.08, i % 2 ? black : oak, cylinder);
					for (let k = 0; k < 5; k++)
						part(x, k * 0.7, -1.96, 0.097, 0.067, 0.097, brass, cylinder);
				}
		}
		if (j === 4) {
			for (const side of [-1, 1]) {
				part(side * 2.68, 1.79, -1.97, 1.36, 3.8, 0.09, 0x321d17);
				for (const edge of [-0.655, 0.655]) {
					part(side * 2.68 + edge, 1.79, -1.64, 0.081, 3.82, 0.7, oak);
					part(side * 2.68 + edge, 1.79, -1.28, 0.028, 3.82, 0.027, brass);
				}
				part(side * 2.68, 3.56, -1.64, 1.5, 0.17, 0.78, oak);
			}

			for (const side of [-1, 1])
				for (let k = 0; k < 6; k++) {
					part(side * 2.68, k * 0.58, -1.64, 1.25, 0.062, 0.56, oak);
					for (let i = 0; i < 9; i++) {
						const h = 0.36 + 0.09 * Math.sin(i * 37 + k);
						part(
							side * 2.68 - 0.51 + 0.125 * i,
							k * 0.58 + 0.03 + h / 2,
							-1.64,
							0.115,
							h,
							0.39,
							[0x612c20, 0x1c453a, 0x885130][(i + k) % 3],
						);
					}
				}
		}
		if (j === 5) {
			for (let i = -5; i <= 5; i++)
				part(i * 0.75, 0.34, -2.28, 0.045, 1, 0.045, black);
			for (const h of [0.38, 0.82]) part(0, h, -2.28, 11, 0.06, 0.07, brass);
		}
	}
	// A brass reading light and bound field notes mark the staffed desks.
	for (const bay of [0, 2, 3, 5]) {
		origin = bay * 12;
		part(1.34, 0.038, -0.41, 0.217, 0.075, 0.217, black, cylinder);
		part(1.34, 0.69, -0.41, 0.021, 1.32, 0.021, brass, cylinder);
		part(1.18, 1.34, -0.41, 0.024, 0.4, 0.024, brass, cylinder, 0, Math.PI / 2);
		part(1.01, 1.28, -0.41, 0.061, 0.17, 0.061, black, cylinder);
		part(
			1.01,
			1.115,
			-0.41,
			1,
			1,
			1,
			oak,
			new T.CylinderGeometry(0.08, 0.273, 0.235, 32),
		);
		const bulb = new T.Mesh(
			new T.SphereGeometry(0.082),
			new T.MeshBasicMaterial({ color: 0xffdc85 }),
		);
		bulb.position.set(origin + 1.01, 0.99, -0.41);
		group.add(bulb);
		for (let n = 0; n < 3; n++) {
			part(-1.07, 0.056 + n * 0.106, 0.34, 0.61, 0.07, 0.41, cream);
			part(
				-1.07,
				0.097 + n * 0.106,
				0.34,
				0.64,
				0.022,
				0.43,
				n === 1 ? oak : black,
			);
		}
	}
	origin = 0;
	books(-0.97, 7, 0.88);
	part(0.51, 0.07, 0, 0.47, 0.14, 0.47, oak, cylinder);
	part(0.51, 0.25, 0, 0.06, 0.38, 0.06, brass, cylinder);
	const globe = rotor(0.51, 0.89, 0, 0.61);
	const globe2 = rotor(0.51, 0.89, 0, 0.53);
	const globe3 = rotor(0.51, 0.89, 0, 0.46);
	part(
		0.51,
		0.89,
		0,
		0.29,
		0.29,
		0.29,
		0x305352,
		new T.SphereGeometry(1, 32, 16),
	);
	origin = 12;
	part(0, 0.045, 0, 0.84, 0.09, 0.47);
	part(0, 0.31, -0.17, 0.24, 0.6, 0.18);
	const screen = panel(0, 0, 0.92, 0, 1.77);
	part(0, 0.048, 0.56, 1.31, 0.09, 0.41, black);
	for (let j = 0; j < 14; j++)
		for (let k = 0; k < 4; k++)
			part(
				-0.57 + j * 0.087,
				0.11,
				0.42 + 0.087 * k,
				0.077,
				0.035,
				0.073,
				j === 13 ? oak : cream,
			);
	origin = 24;
	// Workshop gear train
	part(0, 0.1, 0, 1.83, 0.2, 0.74, oak);
	const gears = [-0.55, 0, 0.55].map((x, j) => {
		const y = j === 1 ? 0.92 : 0.55;
		part(x, y / 2, -0.16, 0.1, y, 0.14);
		dial(x, y, 0, 0.105);
		const gear = rotor(x, y, 0, 0.292);
		for (let i = 0; i < 16; i++) {
			const a = (i * Math.PI) / 8;
			const tooth = new T.Mesh(cube, gear.material);
			tooth.scale.set(0.06, 0.084, 0.06);
			tooth.position.set(0.305 * Math.sin(a), 0.305 * Math.cos(a), 0);
			tooth.rotation.z = -a;
			gear.add(tooth);
			if (i % 4 === 0) {
				const spoke = tooth.clone();
				spoke.scale.set(0.04, 0.29, 0.04);
				spoke.position.multiplyScalar(0.5);
				gear.add(spoke);
			}
		}
		return gear;
	});
	origin = 36;
	// Four indexed archive drawers
	part(0, 0.71, 0, 1.62, 1.42, 0.82, black);
	for (let i = 0; i < 4; i++) {
		const y = 0.19 + i * 0.346;
		part(0, y, 0.425, 1.53, 0.31, 0.09, i % 2 ? oak : 0x984d28);
		part(0, y, 0.51, 0.42, 0.055, 0.09, brass);
		part(-0.54, y, 0.475, 0.24, 0.12, 0.014, cream);
	}
	origin = 48;
	books(-1.21, 4, 0.85);
	panel(4, 0.22, 0.65, 0, 1.58);
	part(0.22, 0.053, 0, 1.87, 0.106, 0.48, oak);
	origin = 60;
	// Shortwave receiver with speaker grille and telescopic aerial
	part(0, 0.5, 0, 1.96, 1, 0.65, oak);
	part(0, 0.5, 0.323, 1.87, 0.91, 0.04, black);
	for (let i = 0; i < 14; i++)
		part(-0.49, 0.157 + i * 0.052, 0.36, 0.68, 0.018, 0.02, brass);
	for (let i = 0; i < 4; i++) dial(0.06 + i * 0.234, 0.265, 0.377, 0.089);
	panel(5, 0.414, 0.674, 0.39, 0.866);
	part(-0.678, 1.44, 0, 0.014, 1.42, 0.014, brass, cylinder, 0, 0.25);
	const wood = document.createElement("canvas");
	wood.width = 1024;
	wood.height = 128;
	const brush = wood.getContext("2d");
	if (brush) {
		brush.fillStyle = "#e8dfd6";
		brush.fillRect(0, 0, 1024, 128);
		for (let n = 0; n < 3900; n++) {
			brush.fillStyle = n % 2 ? "#5334220f" : "#fff5e41c";
			brush.fillRect(
				(n * 471.89) % 1024,
				(n * 33.19) % 128,
				76 + 83 * Math.sin(n),
				1.2,
			);
		}
	}
	const grain = new T.CanvasTexture(wood);
	grain.anisotropy = 4;
	for (const [g, list] of batches) {
		const mesh = new T.InstancedMesh(
			g,
			new T.MeshStandardMaterial({ roughness: 0.68, map: grain }),
			list.length,
		);
		list.forEach(([m, c], i) => {
			mesh.setMatrixAt(i, m);
			mesh.setColorAt(i, c);
		});
		group.add(mesh);
	}
	return {
		group,
		screen,
		animate(t: number) {
			globe.rotation.y = t * 0.34;
			globe2.rotation.x = t * 0.46;
			globe3.rotation.set(0.65, t * 0.73, 0.47);
			gears.forEach((gear, i) => {
				gear.rotation.z = (i === 1 ? -1 : 1) * t * 0.42;
			});
		},
	};
}
export default function Gallery({ still }: { still: boolean }) {
	const { room, project, intro, serial } = useTrip();
	const sky = useLoader(T.TextureLoader, backgrounds[room]);
	sky.colorSpace = T.SRGBColorSpace;
	const scene = useMemo(build, []);
	const vista = useRef<T.Mesh>(null);
	const elapsed = useRef({ serial, time: 0 });
	useEffect(() => {
		if (room < 5) useLoader.preload(T.TextureLoader, backgrounds[room + 1]);
	}, [room]);
	useEffect(
		() => () => {
			scene.group.traverse((o) => {
				if (o instanceof T.Mesh) {
					o.geometry.dispose();
					o.material.map?.dispose();
					o.material.dispose();
					if (o instanceof T.InstancedMesh) o.dispose();
				}
			});
		},
		[scene],
	);
	useEffect(() => {
		const old = scene.screen.material.map;
		scene.screen.material.map = display(project);
		old?.dispose();
	}, [project, scene]);
	useFrame(({ camera, clock }, dt) => {
		if (!(camera instanceof T.PerspectiveCamera) || room < 0) return;
		const t = still ? 0 : clock.elapsedTime;
		scene.animate(t);

		if (elapsed.current.serial !== serial)
			elapsed.current = { serial, time: 0 };
		elapsed.current.time += Math.min(0.08, dt);
		const u = intro && !still ? Math.min(1, elapsed.current.time / 2.7) : 1;
		if (intro && u === 1) settle();
		const [dx, dy, dz, aim, roll] = passage(room, u);
		const narrow = camera.aspect <= 1;
		const base = room * 12;
		const x =
			base -
			(narrow ? 0 : Math.min(1.96, camera.aspect * 0.83)) *
				T.MathUtils.smootherstep(u, 0.18, 1);
		camera.fov = (narrow ? 50 : 46) + (1 - u) * 4;
		camera.position.set(
			x + dx * (narrow ? 0.4 : 1) + 0.045 * Math.sin(t * 0.45),
			1.24 + dy,
			(narrow ? Math.max(5.6, 2.6 / camera.aspect) : 4.42) + dz,
		);
		camera.lookAt(x, narrow ? -0.49 + aim * 1.5 : 0.69 + aim, 0);
		camera.rotateZ(roll);
		camera.updateProjectionMatrix();
		if (vista.current) {
			const d = camera.position.z + 13;
			const height = 2 * d * Math.tan((camera.fov * Math.PI) / 360);
			const size = Math.max(height * 1.778, height * camera.aspect) * 1.09;
			const focus = [0.47, 0.76, 0.56, 0.7, 0.5, 0.74][room];
			const margin = (size - camera.aspect * height) / 2;
			const shift = T.MathUtils.clamp((0.5 - focus) * size, -margin, margin);
			vista.current.quaternion.copy(camera.quaternion);
			vista.current.position.copy(camera.position);
			vista.current.translateZ(-d);
			vista.current.translateX(shift);
			vista.current.translateY(-0.027 * height);
			vista.current.scale.set(size, size * 0.5625, 1);
		}
	});
	return (
		<>
			<Air room={room} still={still} />
			<mesh ref={vista}>
				<planeGeometry />
				<meshBasicMaterial map={sky} />
			</mesh>
			<hemisphereLight intensity={1.72} color="#ffe7c2" groundColor="#e4a671" />
			<directionalLight
				position={[10, 9, 4]}
				intensity={2.35}
				color={palette[room]}
			/>
			<pointLight
				position={[room * 12 + 1, 0.91, 0.24]}
				intensity={3}
				color={palette[room]}
			/>
			<primitive object={scene.group} />
		</>
	);
}
