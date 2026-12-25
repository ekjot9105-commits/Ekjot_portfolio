import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
const ivory = 0xd8dddc,
	iron = 0x354155,
	carbon = 0x101620,
	copper = 0xd65723,
	blue = 0x1a3368;
const tau = Math.PI * 2;
function kit() {
	const parts: T.BufferGeometry[] = [];
	function add(
		g: T.BufferGeometry,
		c: number,
		x = 0,
		y = 0,
		z = 0,
		roll = 0,
		pitch = 0,
		yaw = 0,
	) {
		const geo = g.index ? g.toNonIndexed() : g;
		geo
			.applyMatrix4(
				new T.Matrix4().makeRotationFromEuler(
					new T.Euler(pitch, yaw, roll, "ZXY"),
				),
			)
			.translate(x, y, z);
		const tint = new T.Color(c),
			rgb = new Float32Array(geo.attributes.position.count * 3);
		for (let j = 0; j < rgb.length; j += 3) tint.toArray(rgb, j);
		geo.setAttribute("color", new T.BufferAttribute(rgb, 3));
		geo.deleteAttribute("uv");
		parts.push(geo);
	}
	const box = (
		x: number,
		y: number,
		z: number,
		w: number,
		h: number,
		d: number,
		c: number,
		a = 0,
	) => add(new T.BoxGeometry(w, h, d), c, x, y, z, a);
	const tube = (
		x: number,
		y: number,
		z: number,
		r: number,
		h: number,
		c: number,
		end = r,
	) => add(new T.CylinderGeometry(end, r, h, 16), c, x, y, z, 0, Math.PI / 2);
	function finish() {
		const g = mergeGeometries(parts);
		for (const p of parts) p.dispose();
		return new T.Mesh(
			g,
			new T.MeshStandardMaterial({
				vertexColors: true,
				metalness: 0.43,
				roughness: 0.49,
			}),
		);
	}
	return { add, box, tube, finish };
}
export function craft() {
	const ship = new T.Group(),
		{ add, box, tube, finish } = kit();
	tube(0, 0, -0.24, 0.39, 2.65, ivory, 0.32);
	tube(0, 0, -1.96, 0.08, 0.82, ivory, 0.39);
	tube(0, 0, 1.21, 0.32, 0.33, iron);
	add(
		new T.SphereGeometry(1, 20, 12).scale(0.25, 0.23, 0.69),
		0x172c44,
		0,
		0.24,
		-1.02,
	);
	for (const side of [-1, 1]) {
		const shape = new T.Shape();
		shape.moveTo(0.21, -1.5);
		shape.lineTo(1.96, 1.24);
		shape.lineTo(1.85, 1.49);
		shape.lineTo(0.21, 0.89);
		shape.closePath();
		const wing = new T.ExtrudeGeometry(shape, {
			depth: 0.052,
			bevelThickness: 0.02,
			bevelSize: 0.024,
			bevelSegments: 1,
		}).rotateX(Math.PI / 2);
		if (side < 0) wing.rotateZ(Math.PI);
		add(wing, ivory);

		const x = side * 0.58;
		tube(x, 0, 0.54, 0.25, 1.56, iron, 0.3);
		for (let j = 0; j < 12; j++)
			tube(
				x,
				0,
				0.04 + j * 0.11,
				0.294,
				0.089,
				j === 3 || j === 4 ? copper : j < 8 ? ivory : carbon,
			);
		tube(x, 0, 1.42, 0.26, 0.4, carbon, 0.21);
		tube(x, 0, 1.65, 0.22, 0.12, iron, 0.25);
		box(x, 0.37, 0.96, 0.055, 0.74, 0.54, iron, -side * 0.37);
		box(x + side * 0.11, 0.66, 0.96, 0.065, 0.09, 0.54, copper, -side * 0.37);
		tube(side * 1.8, 0, 1.19, 0.057, 0.79, iron);
		for (let j = 0; j < 7; j++)
			box(
				side * (0.91 + j * 0.103),
				0.044,
				0.79 + j * 0.05,
				0.083,
				0.018,
				0.51 - j * 0.043,
				j === 4 ? copper : iron,
			);
		for (let j = 0; j < 13; j++)
			box(
				side * 0.29,
				0.24,
				-0.52 + j * 0.114,
				0.103,
				0.06,
				0.074,
				j % 4 ? carbon : copper,
			);
		const lamp = new T.Mesh(
			new T.CircleGeometry(0.197, 32),
			new T.MeshBasicMaterial({ color: 0xb9faff }),
		);
		lamp.position.set(x, 0, 1.715);
		ship.add(lamp);
	}
	ship.add(finish());
	return ship;
}
export function facility(id: number) {
	const { add, box, tube, finish } = kit();
	const radius = [0, 1.8, 2.32, 1.5, 1.6, 2.1, 1.6][id];
	tube(0, 0, 0, 0.28, 3.6, iron);
	for (let j = 0; j < 16; j++)
		tube(
			0,
			0,
			j * 0.21 - 1.6,
			j % 3 ? 0.45 : 0.53,
			0.176,
			j % 4 === 0 ? copper : ivory,
		);
	if (id === 6) {
		add(
			new T.SphereGeometry(1.95, 52, 18, 0, tau, 0, 1.31).scale(1, 0.45, 1),
			ivory,
			0,
			0,
			1.12,
			0,
			-Math.PI / 2,
		);
		tube(0, 0, 1.58, 0.043, 2, iron);
		tube(0, 0, 2.6, 0.13, 0.24, copper);
	}
	const hoops = id === 5 ? 3 : id === 2 ? 2 : 1;
	for (let h = 0; h < hoops; h++) {
		const z = (h - (hoops - 1) * 0.5) * 1.5;
		const r = radius - (id === 5 ? h * 0.29 : 0);
		if (id !== 4 && id !== 6) {
			add(new T.TorusGeometry(r, 0.075, 8, 80), iron, 0, 0, z);
			add(new T.TorusGeometry(r - 0.14, 0.024, 6, 80), copper, 0, 0, z);
			for (let j = 0; j < 56; j++) {
				const a = (j * tau) / 56,
					x = Math.cos(a),
					y = Math.sin(a);
				box(
					x * r,
					y * r,
					z,
					0.19,
					r * 0.099,
					j % 7 ? 0.23 : 0.42,
					j % 7 ? ivory : copper,
					a,
				);
				box(x * r, y * r, z + 0.125, 0.056, 0.123, 0.034, carbon, a);
				if (j % 7 === 0)
					box(x * r * 0.5, y * r * 0.5, z, r, 0.071, 0.085, iron, a);
			}
		}
	}
	if (id !== 5)
		for (let n = 0; n < (id === 3 ? 8 : 2); n++) {
			const a = (n * tau) / (id === 3 ? 8 : 2),
				x = Math.cos(a),
				y = Math.sin(a);
			const start = id === 4 || id === 6 ? 0.42 : radius;
			box(x * 1.9, y * 1.9, 0, 3.85, 0.1, 0.12, ivory, a);
			for (let k = 0; k < 8; k++) {
				const d = start + 0.22 + k * 0.278;
				box(d * x, d * y, 0, 0.277, 1.02, 0.055, iron, a);
				for (const side of [-1, 1])
					box(
						d * x - side * 0.255 * y,
						d * y + side * 0.255 * x,
						0.035,
						0.256,
						0.475,
						0.035,
						id === 3 ? copper : blue,
						a,
					);
			}
		}
	for (let j = 0; j < 20; j++) {
		const a = j * 2.4;
		tube(
			0.32 * Math.cos(a),
			0.32 * Math.sin(a),
			1.73,
			0.018,
			0.36 + (j % 6) * 0.21,
			iron,
		);
	}
	if (id === 4)
		for (const side of [-1, 1]) {
			for (let i = 0; i < 4; i++) {
				tube(
					side * 0.85,
					0.1,
					-1.28 + i * 0.84,
					0.36,
					0.78,
					i % 2 ? ivory : iron,
				);
				tube(side * 0.85, 0.1, -1.26 + i * 0.84, 0.365, 0.09, copper);
			}
			box(side * 0.54, 0, 0, 0.65, 0.2, 2.5, iron);
		}
	if (id === 6)
		add(new T.TorusGeometry(1.88, 0.044, 8, 64), copper, 0, 0, 0.91);
	const mesh = finish();
	mesh.rotation.set(0.47, -0.63, 0.32);
	return mesh;
}
