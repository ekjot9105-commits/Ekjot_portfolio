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
		{ add, tube, box, finish } = kit();
	// Cross sections along the keel. Paired bevels catch the rim light.
	const hull = new T.BufferGeometry(),
		vertices: number[] = [];
	const sections = [
		[-3.12, 0.045, 0.04],
		[-2.48, 0.27, 0.15],
		[-1.24, 0.48, 0.31],
		[-0.48, 0.63, 0.35],
		[0.7, 0.76, 0.29],
		[1.59, 0.5, 0.18],
	];
	const profile = [
		[1, 0],
		[0.67, 1],
		[-0.67, 1],
		[-1, 0],
		[-0.64, -0.73],
		[0.64, -0.73],
	];
	for (const [z, w, h] of sections)
		for (const [x, y] of profile) vertices.push(x * w, y * h, z);
	const indices: number[] = [];
	for (let i = 0; i < sections.length - 1; i++)
		for (let j = 0; j < 6; j++) {
			const a = i * 6 + j,
				b = i * 6 + ((j + 1) % 6);
			indices.push(a, b, a + 6, b, b + 6, a + 6);
		}
	hull.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
	hull.setIndex(indices);
	const shell = hull.toNonIndexed();
	shell.computeVertexNormals();
	add(shell, 0xadb6c0);
	tube(0, 0, -3.2, 0.014, 0.32, iron);
	tube(0, 0, 1.54, 0.205, 0.21, carbon);
	const canopy = new T.Mesh(
		new T.SphereGeometry(1, 36, 24),
		new T.MeshPhongMaterial({
			color: 0x184169,
			transparent: true,
			opacity: 0.57,
			depthWrite: false,
			specular: 0xbbeeff,
			shininess: 92,
		}),
	);
	canopy.scale.set(0.291, 0.263, 0.87);
	canopy.position.set(0, 0.235, -1.14);
	ship.add(canopy);
	// Seat, headrest, instrument hood and backlit displays behind the glazing.
	box(0, 0.366, -0.91, 0.29, 0.14, 0.12, carbon);
	box(0, 0.437, -0.92, 0.19, 0.067, 0.085, iron);
	box(0, 0.336, -1.49, 0.38, 0.07, 0.14, carbon);
	for (const side of [-1, 1]) {
		box(side * 0.154, 0.355, -1.14, 0.043, 0.053, 0.48, iron);
		for (let j = 0; j < 4; j++)
			box(
				side * 0.154,
				0.384,
				-1.24 + j * 0.067,
				0.032,
				0.008,
				0.03,
				j === 0 ? copper : 0x83efff,
			);
	}
	add(
		new T.TorusGeometry(1, 0.026, 8, 60).scale(0.299, 0.88, 0.4),
		carbon,
		0,
		0.268,
		-1.14,
		0,
		Math.PI / 2,
	);
	for (const z of [-1.52, -0.81]) {
		add(
			new T.TorusGeometry(0.271, 0.015, 6, 36).scale(0.99, 0.92, 1),
			iron,
			0,
			0.235,
			z,
		);
	}
	for (let i = 0; i < 15; i++)
		box(
			0,
			0.353 - i * 0.006,
			-0.23 + 0.106 * i,
			0.35,
			0.041,
			0.078,
			i % 4 === 0 ? iron : carbon,
		);
	for (const side of [-1, 1]) {
		// Swept lifting surfaces, segmented armour and inset trim.
		function plate(
			points: number[][],
			height: number,
			thick: number,
			c: number,
		) {
			const shape = new T.Shape(
				points.map(([x, z]) => new T.Vector2(x * side, z)),
			);
			const geo = new T.ExtrudeGeometry(shape, {
				depth: thick,
				bevelSize: 0.009,
				bevelThickness: 0.007,
				bevelSegments: 1,
			}).rotateX(Math.PI / 2);
			add(geo, c, 0, height, 0);
		}
		plate(
			[
				[0.28, -1.86],
				[2.52, 1.67],
				[2.26, 1.75],
				[0.37, 1.18],
			],
			0.035,
			0.11,
			iron,
		);
		plate(
			[
				[0.34, -1.75],
				[2.41, 1.58],
				[1.77, 1.34],
				[0.39, 0.13],
			],
			0.064,
			0.024,
			ivory,
		);
		plate(
			[
				[1.02, 0.41],
				[1.72, 1.32],
				[1.09, 1.21],
			],
			0.078,
			0.04,
			0x96a1ac,
		);
		plate(
			[
				[1.25, -0.17],
				[1.37, 0.014],
				[1.37, 0.74],
				[1.25, 0.58],
			],
			0.091,
			0.032,
			copper,
		);
		plate(
			[
				[0.28, -1.74],
				[0.61, -1.13],
				[0.62, 0.46],
				[0.26, -0.21],
			],
			0.236,
			0.14,
			ivory,
		);
		// Side-facing attitude jets, heat shields and nacelle service lines.
		for (const z of [1.22, 1.36]) {
			add(
				new T.CylinderGeometry(0.071, 0.043, 0.18, 12),
				iron,
				side * 1.05,
				0,
				z,
				(-side * Math.PI) / 2,
			);
			add(
				new T.CylinderGeometry(0.048, 0.048, 0.012, 12),
				carbon,
				side * 1.144,
				0,
				z,
				(-side * Math.PI) / 2,
			);
		}
		for (let k = 0; k < 3; k++) {
			const x = side * (0.54 + k * 0.072);
			tube(x, 0.267, 0.82, 0.022, 1.12, k === 1 ? copper : iron);
			for (const z of [0.39, 1.18]) tube(x, 0.267, z, 0.03, 0.062, ivory);
		}
		for (let k = 0; k < 6; k++) {
			const x = side * (1.18 + k * 0.15);
			box(
				x,
				0.099,
				0.53 + k * 0.158,
				0.123,
				0.012,
				0.14,
				k % 2 ? 0x47556b : 0x293649,
			);
		}
		const x = side * 0.8;
		tube(x, 0, 0.34, 0.15, 2.3, iron, 0.34);
		for (let j = 0; j < 17; j++) {
			tube(
				x,
				0,
				-0.39 + j * 0.124,
				j < 3 ? 0.22 + j * 0.028 : 0.313,
				0.11,
				j < 2 || j > 12 ? iron : j === 4 ? copper : ivory,
			);
		}
		tube(x, 0, 1.75, 0.31, 0.46, carbon, 0.25);
		for (let k = 0; k < 18; k++) {
			const a = (k * tau) / 18;
			box(
				x + 0.271 * Math.cos(a),
				0.271 * Math.sin(a),
				1.83,
				0.053,
				0.067,
				0.33,
				k % 3 ? iron : 0x788595,
				a,
			);
		}
		tube(x, 0, 2, 0.271, 0.066, iron);
		for (const r of [0.226, 0.186, 0.139])
			add(new T.TorusGeometry(r, 0.012, 6, 30), carbon, x, 0, 2.04);
		for (let j = 0; j < 9; j++)
			box(x, 0.318, 0.01 + j * 0.094, 0.22, 0.026, 0.045, iron);
		const fin = new T.Shape([
			new T.Vector2(0, 0.12),
			new T.Vector2(0.94, 1.27),
			new T.Vector2(0.92, 1.63),
			new T.Vector2(0, 1.39),
		]);
		const tail = new T.ExtrudeGeometry(fin, {
			depth: 0.047,
			bevelEnabled: false,
		})
			.rotateX(Math.PI / 2)
			.rotateZ(Math.PI / 2);
		add(tail, iron, x, 0.14, 0, -side * 0.46);
		box(x + side * 0.37, 0.89, 1.34, 0.055, 0.094, 0.41, copper, -side * 0.46);
		tube(2.31 * side, 0.046, 1.48, 0.041, 0.74, carbon);
		const light = new T.Mesh(
			new T.SphereGeometry(0.033, 8, 6),
			new T.MeshBasicMaterial({ color: side < 0 ? 0xff3817 : 0x42ffda }),
		);
		light.position.set(side * 2.31, 0.046, 1.86);
		ship.add(light);
		const core = new T.Mesh(
			new T.CircleGeometry(0.186, 36),
			new T.MeshBasicMaterial({ color: 0xbdfaff }),
		);
		core.position.set(x, 0, 2.045);
		ship.add(core);
	}
	for (const sign of [-1, 1]) {
		for (let i = 0; i < 20; i++) {
			const a = (i * tau) / 20;
			tube(
				sign * 0.8 + 0.26 * Math.cos(a),
				0.26 * Math.sin(a),
				2.04,
				0.012,
				0.036,
				i % 2 ? ivory : copper,
			);
		}
		for (let j = 0; j < 9; j++)
			box(
				sign * (1.49 + j * 0.055),
				0.077,
				0.98 + j * 0.055,
				0.031,
				0.012,
				0.16,
				iron,
			);
	}
	// Raised service doors above the fuel cells and a recessed stern radiator.
	for (const side of [-1, 1]) {
		const x = side * 0.8;
		box(x, 0.306, 1.016, 0.25, 0.031, 0.34, carbon);
		box(x, 0.326, 1.016, 0.225, 0.017, 0.3, 0x8896a6);
		for (const offset of [-0.085, 0.085]) {
			for (const z of [0.9, 1.13])
				add(
					new T.CylinderGeometry(0.012, 0.012, 0.01, 6),
					carbon,
					x + offset,
					0.338,
					z,
				);
		}
		for (let k = 0; k < 4; k++)
			box(x, 0.337, 0.962 + k * 0.037, 0.135, 0.008, 0.019, iron);
		for (const rail of [-1, 1]) {
			const pipeX = x + rail * 0.202;
			tube(pipeX, 0.243, 1.18, 0.021, 0.72, 0xbd906b);
			for (const z of [0.84, 1.14, 1.52])
				tube(pipeX, 0.243, z, 0.032, 0.05, iron);
		}
		box(side * 0.34, 0.157, 1.53, 0.28, 0.13, 0.14, iron);
		for (let k = 0; k < 5; k++)
			box(side * (0.24 + 0.05 * k), 0.16, 1.607, 0.028, 0.096, 0.018, carbon);
	}
	// Paired ceramic bands and exposed fasteners sit on the engine rails.
	for (const side of [-1, 1]) {
		for (let i = 0; i < 3; i++) {
			const z = 1.24 + i * 0.085;
			box(side * 0.8, 0.322, z, 0.23, 0.014, 0.044, i === 0 ? copper : ivory);
		}
	}
	const skin = finish();
	skin.material.metalness = 1;
	skin.material.onBeforeCompile = (shader) => {
		shader.vertexShader =
			"varying vec3 plating;\n" +
			shader.vertexShader.replace(
				"#include <begin_vertex>",
				"#include <begin_vertex>\nplating=position;",
			);
		shader.fragmentShader =
			"varying vec3 plating;\n" +
			shader.fragmentShader.replace(
				"#include <roughnessmap_fragment>",
				`
 #include <roughnessmap_fragment>
 vec2 panel=plating.xz+plating.y*vec2(.34,.67);
 vec2 grid=panel*vec2(4.,2.4);
 grid.y+=.33*floor(grid.x);
 vec2 tile=fract(grid);
 vec2 dist=min(tile,1.-tile);
 float aa=clamp(length(fwidth(panel))*2.,.004,.1);
 float seam=(1.-smoothstep(.0,.019+aa,min(dist.x,dist.y)))*(.016/(aa+.016));
 float rivet=1.-smoothstep(.012,.024+aa,length(dist-.065));
 float alloy=fract(sin(dot(floor(grid),vec2(41.1,29.7)))*893.);
 float grit=.5+.5*sin(panel.x*440.+sin(panel.y*13.))*(1.-smoothstep(.002,.014,fwidth(panel.x)));
 // Restrict edge wear to resolved seams to avoid shimmer at flight distance.
 float wear=seam*grit*(1.-smoothstep(.025,.085,aa));
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.52,.56,.61),.38*wear);
 float heat=smoothstep(1.16,2.02,plating.z);
 float paint=smoothstep(.28,.6,diffuseColor.g);
 float metal=smoothstep(.006,.029,diffuseColor.b)*(1.-paint);
 roughnessFactor=mix(.56,.24+.16*grit,metal)+.14*seam+.1*heat-.19*paint;
 float rim=pow(1.-abs(dot(normalize(vNormal),normalize(vViewPosition))),4.);
 diffuseColor.rgb+=vec3(.09,.16,.23)*rim*(.24+metal);
 diffuseColor.rgb*=vec3(1.,1.-heat*.17,1.-heat*.29)*(.84+.085*grit+.12*alloy-.52*seam-.32*rivet);
 `,
			);
		shader.fragmentShader = shader.fragmentShader.replace(
			"#include <metalnessmap_fragment>",
			"#include <metalnessmap_fragment>\nmetalnessFactor=.08+.69*metal;",
		);
	};
	ship.add(skin);
	return ship;
}
// One rigid draw call per engine. The petals pivot together around the throat.
export function nozzle() {
	const { box, add, finish } = kit();
	add(new T.TorusGeometry(0.268, 0.023, 8, 36), iron);
	for (let k = 0; k < 18; k++) {
		const a = (k * tau) / 18;
		box(
			0.257 * Math.cos(a),
			0.257 * Math.sin(a),
			0.116,
			0.039,
			0.079,
			0.234,
			k % 3 ? 0x687384 : 0xb89e89,
			a,
		);
		box(
			0.28 * Math.cos(a),
			0.28 * Math.sin(a),
			0.068,
			0.018,
			0.032,
			0.14,
			carbon,
			a,
		);
	}
	const mesh = finish();
	mesh.material.metalness = 0.71;
	mesh.material.roughness = 0.32;
	return mesh;
}

// A long cargo spine with strapped pressure tanks and folding radiator panels.
export function freighter() {
	const { box, tube, finish } = kit();
	box(0, 0, 0, 0.68, 0.64, 5.3, iron);
	tube(0, 0, -2.75, 0.47, 0.79, ivory, 0.68);
	tube(0, 0, -3.15, 0.39, 0.09, blue);
	for (const side of [-1, 1]) {
		const x = side * 0.8;
		for (let k = 0; k < 3; k++) {
			const z = -1.65 + k * 1.28;
			tube(x, 0, z, 0.51, 1.15, k === 1 ? copper : ivory);
			for (const offset of [-0.46, 0.46])
				tube(x, 0, z + offset, 0.54, 0.11, iron);
		}
		box(side * 0.74, 0, 1.66, 1.54, 0.31, 0.3, iron);
		tube(x, 0, 1.95, 0.34, 0.86, carbon, 0.46);
		tube(x, 0, 2.41, 0.31, 0.06, 0x76cfff);
		box(side * 1.49, 0.59, 0, 3, 0.09, 0.1, iron);
		box(side * 0.33, 0.34, 0, 0.12, 0.58, 0.18, iron);
		for (let k = 0; k < 7; k++)
			box(side * 2.1, 0.61, (k - 3) * 0.31, 1.68, 0.045, 0.28, blue);
	}
	return finish();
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
	// Mission hardware shares a pressure spine but changes the silhouette.
	if (id === 1) {
		// Observatory with a baffled optical barrel
		tube(0, 0, 2.03, 0.55, 1.12, iron, 0.78);
		tube(0, 0, 2.6, 0.79, 0.09, ivory);
		tube(0, 0, 2.66, 0.69, 0.045, blue);
		for (const y of [-1, 1]) tube(0, y * 1.79, 0, 0.26, 1.32, ivory);
	} else if (id === 2) {
		// Transfer pods bridging the twin habitat wheels
		for (let k = 0; k < 6; k++) {
			const a = (k * tau) / 6,
				x = radius * Math.cos(a),
				y = radius * Math.sin(a);
			tube(x, y, 0, 0.18, 1.92, ivory);
			for (const z of [-0.48, 0, 0.48]) tube(x, y, z, 0.19, 0.065, iron);
		}
	} else if (id === 3) {
		// Layered solar heat shield
		for (let k = 0; k < 4; k++)
			tube(0, 0, 1.7 + k * 0.11, 1.36 - 0.16 * k, 0.066, k % 2 ? copper : iron);
	} else if (id === 4) {
		// Paired freight gantries
		for (const side of [-1, 1]) {
			box(0, side * 0.63, 0, 4.4, 0.09, 0.11, iron);
			for (let k = -2; k <= 2; k++) {
				tube(k * 0.93, side * 1.05, 0, 0.34, 1.76, ivory);
				tube(k * 0.93, side * 1.05, 0.76, 0.36, 0.18, copper);
				box(k * 0.93, side * 0.74, 0, 0.18, 0.44, 0.22, iron);
			}
		}
	} else if (id === 5) {
		for (let k = 0; k < 3; k++) {
			const a = (tau * k) / 3;
			box(1.43 * Math.cos(a), 1.43 * Math.sin(a), 0, 0.21, 0.22, 3.8, ivory, a);
		}
	} else {
		for (const side of [-1, 1]) {
			tube(side * 2.75, 0, 0, 0.13, 1.5, iron);
			add(
				new T.SphereGeometry(0.65, 24, 10, 0, tau, 0, 1.4).scale(1, 0.38, 1),
				ivory,
				side * 2.75,
				0,
				0.8,
				0,
				-Math.PI / 2,
			);
		}
	}
	// Bearing race, service bolts and a folded communications boom.
	add(new T.TorusGeometry(0.51, 0.043, 8, 48), iron, 0, 0, 1.56);
	for (let k = 0; k < 16; k++) {
		const a = (k * tau) / 16;
		tube(
			0.51 * Math.cos(a),
			0.51 * Math.sin(a),
			1.61,
			0.029,
			0.093,
			k % 4 ? ivory : copper,
		);
	}
	if (id !== 6) {
		box(0, 0.68, -1.36, 0.074, 0.67, 0.076, iron);
		tube(0, 0.99, -1.42, 0.043, 1.22, ivory);
		tube(0, 0.99, -2.04, 0.077, 0.12, copper);
	}
	const mesh = finish();
	mesh.rotation.set(0.47, -0.63, 0.32);
	return mesh;
}
