import * as T from "three";
type Point = [number, number, number];
const up = new T.Vector3(0, 1, 0),
	tau = Math.PI * 2;
const iron = 0x383d39,
	copper = 0xa74c2b,
	linen = 0xe6d4b2;
function randomSource() {
	let seed = 927;
	return () => {
		seed = (seed * 16807) % 2147483647;
		return seed / 2147483647;
	};
}
// Layer grain, scratches and weathering onto local UVs.
function surface(wood: boolean) {
	const rand = randomSource();
	const c = document.createElement("canvas");
	c.width = 512;
	c.height = 256;
	const ctx = c.getContext("2d");
	if (!ctx) throw Error("Missing canvas");
	ctx.fillStyle = "#dbdbdb";
	ctx.fillRect(0, 0, 512, 256);
	for (let i = 0; i < 32000; i++) {
		const r = rand(),
			a = wood ? rand() * 100 : rand() * 6;
		ctx.fillStyle = r > 0.6 ? "#ffffff25" : "#00000018";
		ctx.fillRect(rand() * 512, rand() * 256, a + 1, wood ? rand() * 2 : a + 1);
	}
	if (wood)
		for (let i = 0; i < 38; i++) {
			ctx.fillStyle = "#160d0766";
			ctx.fillRect(rand() * 512, rand() * 256, rand() * 180, 1 + rand() * 2);
		}
	const texture = new T.CanvasTexture(c);
	texture.wrapS = texture.wrapT = T.RepeatWrapping;
	texture.anisotropy = 4;
	return new T.MeshStandardMaterial({
		map: texture,
		bumpMap: texture,
		bumpScale: wood ? 0.009 : 0.013,
		roughness: 0.86,
	});
}
export function landscape(stone: T.Texture, trees: T.Texture) {
	const rand = randomSource(),
		group = new T.Group(),
		dish = new T.Group();
	const metal = surface(false),
		timber = surface(true),
		glow = new T.MeshBasicMaterial();
	const cube = new T.BoxGeometry(),
		pipe = new T.CylinderGeometry(1, 1, 1, 7),
		drum = new T.CylinderGeometry(1, 1, 1, 48);
	const rock = new T.IcosahedronGeometry(1, 1);
	const rp = rock.attributes.position;
	for (let i = 0; i < rp.count; i++) {
		const x = rp.getX(i),
			y = rp.getY(i),
			z = rp.getZ(i);
		const k = 1 + 0.19 * Math.sin(38 * x + 9 * y + 21 * z);
		rp.setXYZ(i, x * k + y * 0.24, y * k, z * k);
	}
	rock.computeVertexNormals();
	const batches = new Map<
		string,
		{
			parent: T.Group;
			g: T.BufferGeometry;
			m: T.Material;
			items: [T.Matrix4, T.Color][];
		}
	>();
	let parent = group;
	function add(
		g: T.BufferGeometry,
		p: Point,
		size: Point,
		color: number,
		yaw = 0,
		m: T.Material = metal,
		q?: T.Quaternion,
	) {
		const key = [parent.id, g.id, m.id].join("-");
		const batch = batches.get(key) ?? {
			parent,
			g,
			m,
			items: [] as [T.Matrix4, T.Color][],
		};
		const matrix = new T.Matrix4().compose(
			new T.Vector3(...p),
			q ?? new T.Quaternion().setFromAxisAngle(up, yaw),
			new T.Vector3(...size),
		);
		batch.items.push([matrix, new T.Color(color)]);
		batches.set(key, batch);
	}
	function wire(a: Point, b: Point, r = 0.024, color = iron) {
		const dir = new T.Vector3(...b).sub(new T.Vector3(...a));
		add(
			pipe,
			[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2],
			[r, dir.length(), r],
			color,
			0,
			metal,
			new T.Quaternion().setFromUnitVectors(up, dir.normalize()),
		);
	}
	// Planks follow a shallow sag, with a deeper suspension cable above.
	const deck = (d: number) => -0.65 * Math.sin((d * Math.PI) / 30);
	const cable = (d: number) => 3.45 - (3 * 4 * d * (30 - d)) / 900;
	for (let i = 0; i < 120; i++) {
		const d = (i + 0.5) / 4;
		add(
			cube,
			[0, deck(d) - 0.06, -d],
			[2.46 + rand() * 0.1, 0.12, 0.239],
			[0xb58b64, 0x997452, 0xc29b70, 0x95765b][i % 4],
			(rand() - 0.5) * 0.008,
			timber,
		);
		for (const x of [-1, 1])
			add(pipe, [x, deck(d) + 0.004, -d], [0.032, 0.009, 0.032], iron);
	}
	for (const x of [-1.17, 1.17]) {
		for (const d of [0, 30]) {
			add(cube, [x, 1.52, -d], [0.21, 4.1, 0.26], iron);
			for (const y of [0.12, 1.1, 3.1, 3.45])
				add(cube, [x, y, -d], [0.27, 0.12, 0.31], copper);
			wire([x, 3.45, -d], [x * 1.75, 0, d === 0 ? 3 : -33], 0.05);
			add(pipe, [x, 3.63, -d], [0.084, 0.15, 0.084], 0xffb447, 0, glow);
		}
		for (let d = 0; d < 30; d++) {
			for (const h of [-0.16, 0.32, 0.71, 1.09])
				wire(
					[x, deck(d) + h, -d],
					[x, deck(d + 1) + h, -d - 1],
					h < 0 ? 0.082 : h === 1.09 ? 0.041 : 0.012,
				);
			wire([x, cable(d), -d], [x, cable(d + 1), -d - 1], 0.048);
			wire([x, deck(d) - 0.12, -d], [x, cable(d), -d], 0.017);
			if (d % 2 === 0)
				add(cube, [x, deck(d) + 0.45, -d], [0.07, 1.4, 0.07], iron);
		}
	}
	const wind = { value: 0 };
	stone.wrapS = stone.wrapT = T.RepeatWrapping;
	stone.anisotropy = 4;
	const granite = new T.MeshStandardMaterial({
		map: stone,
		bumpMap: stone,
		bumpScale: 0.045,
		roughness: 0.97,
		vertexColors: true,
	});
	const rubble = new T.MeshStandardMaterial({ map: stone, roughness: 1 });
	const leaves = new T.MeshLambertMaterial({
		map: trees,
		side: T.DoubleSide,
		alphaTest: 0.24,
		emissiveMap: trees,
		emissive: 0xaaa899,
	});
	const grass = new T.MeshLambertMaterial({
		side: T.DoubleSide,
		vertexColors: true,
	});
	for (const mat of [leaves, grass]) {
		mat.onBeforeCompile = (shader) => {
			shader.uniforms.wind = wind;
			shader.vertexShader =
				"uniform float wind;\n" +
				shader.vertexShader.replace(
					"#include <begin_vertex>",
					"#include <begin_vertex>\n transformed.x += position.y*position.y*.012*sin(wind+instanceMatrix[3].x+position.y);",
				);
		};
	}
	// Two tree species, each made from intersecting foliage cards rooted at the trunk.
	const species = [
		[0.19, 0.38],
		[0.67, 0.59],
	].map(([center, width]) => {
		const g = new T.PlaneGeometry(1, 1, 1, 5);
		g.translate(0, 0.5, 0);
		const uv = g.attributes.uv;
		for (let i = 0; i < uv.count; i++)
			uv.setX(i, center + (uv.getX(i) - 0.5) * width);
		return g;
	});
	function tree(x: number, y: number, z: number, h: number, far = false) {
		const broad = rand() < 0.24;
		const w = h * (broad ? 0.59 : 0.39) * (0.88 + rand() * 0.23);
		const tint = far
			? 0x778e91
			: [0xd1c5a4, 0x9eaa93, 0xf6e2b4][Math.floor(rand() * 3)];
		const yaw = rand() * 0.6 - 0.3;
		for (let j = 0; j < (far ? 1 : 2); j++)
			add(
				species[Number(broad)],
				[x, y - 0.03 * h, z],
				[w, h, 1],
				tint,
				yaw + j * 1.57,
				leaves,
			);
	}
	// Clumps of tapered blades with dark roots and sunlit tips.
	const blades = new T.BufferGeometry(),
		vertices: number[] = [],
		rgb: number[] = [];
	for (let n = 0; n < 24; n++) {
		const a = rand() * tau,
			x = rand() - 0.5,
			z = rand() - 0.5,
			h = 0.38 + rand() * 0.62;
		vertices.push(
			x - 0.05,
			0,
			z,
			x + 0.05,
			0,
			z + 0.045,
			x + 0.53 * Math.cos(a),
			h,
			z + 0.5 * Math.sin(a),
		);
		rgb.push(0.13, 0.12, 0.08, 0.35, 0.32, 0.14, 1, 0.92, 0.66);
	}
	blades.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
	blades.setAttribute("color", new T.Float32BufferAttribute(rgb, 3));
	blades.computeVertexNormals();
	const flower = new T.OctahedronGeometry();
	const flowers = new T.MeshBasicMaterial();
	// A closed, continuous lip joins the walkable plateau to fluted stone walls.
	for (const [cz, r] of [
		[-41, 11],
		[14, 14],
	]) {
		const steps = 196,
			rows = 92;
		const cliff = new T.PlaneGeometry(1, 1, steps, rows);
		const pos = cliff.attributes.position,
			uv = cliff.attributes.uv;
		const tint: number[] = [];
		for (let j = 0; j <= rows; j++)
			for (let i = 0; i <= steps; i++) {
				const a = (i * tau) / steps,
					idx = j * (steps + 1) + i;
				const depth = Math.max(j - 28, 0) * 0.68;
				const u = a + 0.012 * depth;
				const ridge =
					Math.sin(9 * u) +
					0.5 * Math.sin(21 * u) +
					0.24 * Math.sin(51 * u + depth);
				const t = Math.min(j / 28, 1);
				const edge = Math.min(1, Math.abs(Math.sin(a)) * 4);
				const rad =
					t * r +
					edge * t ** 4 * (1.35 + ridge + 0.21 * Math.sin(depth * 3 + a * 8)) +
					depth * 0.32;
				const x = rad * Math.sin(a),
					z = cz + rad * Math.cos(a);
				const side = T.MathUtils.smoothstep(Math.abs(x), 1.3, 5);
				const y =
					side * t * t * (1.24 + 0.7 * ridge + 0.12 * Math.sin(z * 5)) -
					0.04 -
					depth;
				pos.setXYZ(idx, x, y, z);
				uv.setXY(idx, (i / steps) * 9, (depth - r * t) / 7);
				const green = j < 29 && Math.abs(x) > 1.55;
				const shade = 0.79 + 0.11 * ridge + rand() * 0.13;
				tint.push(
					shade * (green ? 0.53 : 1),
					shade * (green ? 0.63 : 0.99),
					shade * (green ? 0.24 : 0.96),
				);
				if (j > 6 && j <= 28 && Math.abs(x) > 1.59) {
					if (rand() < 0.63) {
						const h = 0.26 + rand() * 0.59;
						add(
							blades,
							[x, y - 0.09, z],
							[h, h, h],
							rand() < 0.32 ? 0xbb9b44 : 0x798637,
							a,
							grass,
						);
						if (rand() < 0.16)
							for (let k = 0; k < 4; k++)
								add(
									flower,
									[
										x + rand() * 0.24,
										y + h * 0.62 + rand() * 0.12,
										z + rand() * 0.19,
									],
									[0.045, 0.045, 0.042],
									rand() < 0.8 ? 0xff8624 : 0xffdc85,
									a,
									flowers,
								);
					}
					if (rand() < 0.09) {
						const s = Math.min(
							0.12 + rand() ** 3 * 1.26,
							(Math.abs(x) - 1.38) * 0.63,
						);
						add(
							rock,
							[x, y - 0.12, z],
							[s, s * 0.82, s * 0.77],
							0xb4aaa1,
							a,
							rubble,
						);
					}
					if (
						j > 16 &&
						rand() < 0.032 &&
						Math.abs(x) > 4.8 &&
						!(cz > 0 && x > 0 && x < 9)
					)
						tree(x, y - 0.33, z, 1.4 + rand() ** 2 * 6);
				}
				if (j > 29 && j < 55 && rand() < 0.052) {
					const s = 0.5 + rand() * 1.35;
					if (Math.abs(x) < 1.6 + s * 1.55) continue;
					add(rock, [x, y, z], [s, s * 1.7, s * 0.7], 0xb5b0a2, a, rubble);
				}
			}
		cliff.setAttribute("color", new T.Float32BufferAttribute(tint, 3));
		cliff.computeVertexNormals();
		const wall = new T.Mesh(cliff, granite);
		wall.castShadow = wall.receiveShadow = true;
		group.add(wall);
	}
	tree(-5.8, -0.32, 3.1, 13);
	tree(-4.3, -0.27, 2.2, 8);
	tree(-6.1, -0.45, -35.6, 9.6);
	tree(7, -0.34, -37, 8);
	tree(8.6, -0.21, -39, 10.5);
	// Off-axis spurs descend into the pass. Sample the same surface for the tree line.
	for (let layer = 0; layer < 3; layer++) {
		const g = new T.PlaneGeometry(284, 74, 236, 60),
			p = g.attributes.position;
		for (let i = 0; i < p.count; i++) {
			const x = p.getX(i),
				z = p.getY(i);
			let y =
				-20 -
				layer * 6 -
				Math.abs(z) * 0.64 +
				Math.sin(x * 0.054 + layer * 4) * 9 +
				4 * Math.sin(x * 0.132 + layer * 2);
			for (let k = 1; k < 16; k *= 2)
				y +=
					(Math.sin(x * 0.28 * k + Math.sin(z * k * 0.13)) *
						Math.cos(z * 0.22 * k) *
						2) /
					k;
			const worldZ = z - 85 - layer * 57;
			p.setXYZ(i, x, y, worldZ);
			if (Math.abs(z) < 14 && rand() < 0.33)
				tree(x, y - 0.6, worldZ, 1.3 + rand() * 3.1, true);
		}
		g.computeVertexNormals();
		group.add(
			new T.Mesh(
				g,
				new T.MeshLambertMaterial({
					color: [0x193435, 0x304849, 0x486264][layer],
				}),
			),
		);
	}
	const haze = makeMist(group, rand);
	// Stepped service decks and mullions
	for (const [y, r, h, c] of [
		[0.35, 5.7, 0.7, iron],
		[3.45, 5.05, 5.6, copper],
		[6.45, 5.5, 0.5, iron],
		[7.55, 4.65, 1.8, 0x293c40],
		[8.6, 5, 0.32, linen],
		[9.2, 3.6, 1, iron],
		[10, 1.35, 2, linen],
	]) {
		add(drum, [0, y, -39], [r, h, r], c);
	}
	for (let i = 0; i < 48; i++) {
		const a = (tau * i) / 48;
		function radial(
			r: number,
			y: number,
			w: number,
			h: number,
			c: number,
			m: T.Material = metal,
		) {
			add(
				cube,
				[Math.sin(a) * r, y, -39 + Math.cos(a) * r],
				[w, h, 0.11],
				c,
				a,
				m,
			);
		}
		radial(
			4.66,
			7.52,
			0.49,
			1.41,
			i % 7 === 0 ? 0x253338 : i % 3 ? 0xefad60 : 0xffda84,
			glow,
		);
		if (i > 1 && i < 47) radial(5.06, 3.43, 0.085, 5.55, iron);
		radial(5.42, 7.07, 0.04, 0.8, iron);
		for (const h of [7.07, 7.48]) radial(5.42, h, 0.73, 0.043, iron);
		if (i % 4 === 0) radial(5.07, 4.58, 0.48, 0.91, 0x212d2b);
	}
	for (const h of [2.9, 3.12, 5.92])
		add(drum, [0, h, -39], [5.12, 0.11, 5.12], linen);
	add(cube, [0, 1.46, -33.63], [2.85, 3, 0.91], iron);
	for (const x of [-0.53, 0.53]) {
		add(cube, [x, 1.17, -33.13], [1.04, 2.34, 0.13], 0x6c786d);
		add(cube, [x, 1.64, -33.05], [0.68, 0.45, 0.06], 0x17272a);
		for (let j = 0; j < 7; j++)
			add(cube, [x, 0.34 + j * 0.062, -33.05], [0.65, 0.03, 0.05], iron);
		add(cube, [x * 0.33, 1, -33.02], [0.06, 0.41, 0.09], linen);
	}
	add(cube, [0, 2.65, -33.13], [1.86, 0.095, 0.14], 0xffbd63, 0, glow);
	for (let j = 0; j < 12; j++) {
		wire(
			[3, 8 + j * 0.8, -40],
			[3, 8.8 + j * 0.8, -40],
			0.084,
			j % 2 ? linen : copper,
		);
		wire([3, 8 + j * 0.8, -40], [3.55, 8.8 + j * 0.8, -40], 0.024);
	}
	wire([3.55, 8, -40], [3.55, 17.6, -40], 0.038);
	const beacon = new T.Mesh(
		new T.SphereGeometry(0.115),
		new T.MeshBasicMaterial({ color: 0xff4511 }),
	);
	beacon.position.set(3, 17.7, -40);
	group.add(beacon);
	parent = dish;
	dish.position.set(0, 12, -39);
	dish.rotation.z = 0.78;
	const bowl = new T.LatheGeometry(
		Array.from(
			{ length: 25 },
			(_, i) => new T.Vector2(i / 6, (i / 24) ** 2 * 1.26),
		),
		64,
	);
	const shell = metal.clone();
	shell.side = T.DoubleSide;
	add(bowl, [0, 0, 0], [1, 1, 1], linen, 0, shell);
	for (let j = 0; j < 32; j++) {
		const a = (tau * j) / 32;
		const rim: Point = [4 * Math.sin(a), 1.26, 4 * Math.cos(a)];
		wire([0, -0.46, 0], rim, 0.042);
		if (j % 8 === 0) wire(rim, [0, 3.25, 0], 0.034);
	}
	add(drum, [0, 3.28, 0], [0.2, 0.38, 0.2], iron);
	group.add(dish);
	for (const { parent, g, m, items } of batches.values()) {
		const mesh = new T.InstancedMesh(g, m, items.length);
		items.forEach(([matrix, color], i) => {
			mesh.setMatrixAt(i, matrix);
			mesh.setColorAt(i, color);
		});
		mesh.castShadow = m !== glow;
		mesh.receiveShadow = true;
		parent.add(mesh);
	}
	return { group, dish, beacon, haze, wind };
}

function makeMist(group: T.Group, rand: () => number) {
	const canvas = document.createElement("canvas");
	canvas.width = 512;
	canvas.height = 128;
	const ctx = canvas.getContext("2d");
	if (!ctx) throw Error("Missing canvas");
	for (let i = 0; i < 340; i++) {
		const x = 60 + rand() * 392,
			y = 50 + rand() * 28,
			r = 12 + rand() * 35;
		const gradient = ctx.createRadialGradient(x, y, 0, x, y, r);
		gradient.addColorStop(0, "rgba(235,238,230,.12)");
		gradient.addColorStop(1, "rgba(211,223,227,0)");
		ctx.fillStyle = gradient;
		ctx.fillRect(x - r, y - r, r * 2, r * 2);
	}
	const haze = new T.Group();
	const mat = new T.SpriteMaterial({
		map: new T.CanvasTexture(canvas),
		transparent: true,
		opacity: 0.42,
		depthWrite: false,
	});
	for (let i = 0; i < 25; i++) {
		const bank = new T.Sprite(mat);
		bank.scale.set(38 + rand() * 68, 5 + rand() * 11, 1);
		bank.position.set(rand() * 170 - 97, -9 - rand() * 17, -31 - rand() * 110);
		haze.add(bank);
	}
	group.add(haze);
	return haze;
}
