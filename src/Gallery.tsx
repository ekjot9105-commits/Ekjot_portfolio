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
			if (j < 2) g.fillText("?", x + 255, 334);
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
	for (let j = -1; j < 7; j++) {
		origin = j * 6;
		for (let k = 0; k < 14; k++)
			part(
				0,
				-0.075,
				-1.09 + k * 0.18,
				5.998,
				0.15,
				0.178,
				k % 3 === 0 ? 0x764128 : 0x824728,
			);
		part(0, -0.65, 0.93, 6, 1, 0.14, black);
		part(0, -0.21, 1.02, 6, 0.024, 0.03, brass);
		part(0, 0.02, -1.35, 6, 0.16, 0.46, black);
		for (const x of [-2.94, 1.98]) {
			part(x, 1.7, -1.4, 0.13, 5, 0.18);
			part(x + 0.071, 1.7, -1.31, 0.018, 5, 0.035, brass);
		}
		part(0, 2.42, -1.39, 6, 0.072, 0.12);
	}
	// A brass reading light and bound field notes mark the staffed desks.
	for (const bay of [0, 2, 3, 5]) {
		origin = bay * 6;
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
	origin = 6;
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
	origin = 12;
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
	origin = 18;
	// Four indexed archive drawers
	part(0, 0.71, 0, 1.62, 1.42, 0.82, black);
	for (let i = 0; i < 4; i++) {
		const y = 0.19 + i * 0.346;
		part(0, y, 0.425, 1.53, 0.31, 0.09, i % 2 ? oak : 0x984d28);
		part(0, y, 0.51, 0.42, 0.055, 0.09, brass);
		part(-0.54, y, 0.475, 0.24, 0.12, 0.014, cream);
	}
	origin = 24;
	books(-1.21, 4, 0.85);
	panel(4, 0.22, 0.65, 0, 1.58);
	part(0.22, 0.053, 0, 1.87, 0.106, 0.48, oak);
	origin = 30;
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
	const { room, project } = useTrip();
	const sky = useLoader(T.TextureLoader, "/valley.webp");
	sky.colorSpace = T.SRGBColorSpace;
	const scene = useMemo(build, []);
	const vista = useRef<T.Mesh>(null);
	const last = useRef(room * 6);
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
		last.current = still
			? room * 6
			: T.MathUtils.damp(last.current, room * 6, 7, Math.min(0.08, dt));
		const narrow = camera.aspect <= 1;
		const x =
			last.current - (narrow ? 0 : Math.min(1.96, camera.aspect * 0.83));
		camera.fov = narrow ? 50 : 46;
		camera.position.set(
			x + 0.045 * Math.sin(t * 0.45),
			1.24,
			narrow ? Math.max(5.6, 2.6 / camera.aspect) : 4.42,
		);
		camera.lookAt(x, narrow ? -0.49 : 0.69, 0);
		camera.updateProjectionMatrix();
		if (vista.current) {
			const size = Math.max(34, camera.aspect * 18);
			vista.current.position.set(
				x + (15 - last.current) * 0.22,
				narrow ? -6 : -0.75,
				-13,
			);
			vista.current.scale.set(size, size * 0.5625, 1);
		}
	});
	return (
		<>
			<mesh ref={vista}>
				<planeGeometry />
				<meshBasicMaterial map={sky} />
			</mesh>
			<hemisphereLight intensity={1.72} color="#ffe7c2" groundColor="#e4a671" />
			<directionalLight
				position={[10, 9, 4]}
				intensity={2.35}
				color="#ffd18b"
			/>
			<pointLight
				position={[room * 6 + 1, 0.91, 0.24]}
				intensity={3}
				color="#ffbd60"
			/>
			<primitive object={scene.group} />
		</>
	);
}
