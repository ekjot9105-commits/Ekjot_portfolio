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
export function landscape() {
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
	// Broken stone outcrops, tapering into the gorge.
	for (const [cz, r] of [
		[-41, 11],
		[14, 14],
	]) {
		add(drum, [0, -23.03, cz], [r, 46, r], 0x514e43);
		for (let i = 0; i < 870; i++) {
			const a = rand() * tau,
				y = -(rand() ** 2) * 39;
			const rad = r + rand() * 2 - y * 0.25;
			const x = Math.sin(a) * rad,
				z = cz + Math.cos(a) * rad;
			if (Math.abs(x) < 3.55) continue;
			const size = 0.3 + rand() * 2.25;
			add(
				rock,
				[x, y - size * 0.68, z],
				[size, size * 1.45, size * 0.76],
				[0x63594c, 0x414848, 0x827464, 0x56564a][i % 4],
				a,
			);
			if (y > -2)
				add(
					rock,
					[x, y + size * 0.32, z],
					[size, 0.35, size * 0.8],
					0x3e471b,
					a,
				);
		}
	}
	// Instanced irregular fir boughs and understory.
	const foliage = new T.MeshLambertMaterial({
		side: T.DoubleSide,
		vertexColors: true,
	});
	const wind = { value: 0 };
	foliage.onBeforeCompile = (shader) => {
		shader.uniforms.wind = wind;
		shader.vertexShader =
			"uniform float wind;\n" +
			shader.vertexShader.replace(
				"#include <begin_vertex>",
				"#include <begin_vertex>\n transformed.x+=.009*position.y*position.y*sin(wind+instanceMatrix[3].x);",
			);
	};
	const verts: number[] = [],
		colors: number[] = [];
	for (let j = 0; j < 295; j++) {
		const a = j * 2.4,
			h = rand() * 0.87 + 0.13,
			w = (1.1 - h) * (0.08 + rand() * 0.16);
		const x = Math.cos(a) * w,
			z = Math.sin(a) * w;
		verts.push(
			0,
			h + 0.09,
			0,
			x + z * 0.19,
			h - 0.04,
			z - x * 0.19,
			x - z * 0.38,
			h + rand() * 0.03,
			z + x * 0.38,
		);
		for (const light of [0.36, 1, 0.7]) colors.push(light, light, light);
	}
	const fir = new T.BufferGeometry();
	fir.setAttribute("position", new T.Float32BufferAttribute(verts, 3));
	fir.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
	for (let i = 0; i < 200; i++) {
		const near = i % 2 === 0,
			x = (rand() - 0.5) * (near ? 23 : 20),
			z = near ? rand() * 11 : -32 - rand() * 15;
		if (Math.abs(x) < (near ? 3 : 5.5) || (near && x > 0 && x < 9)) continue;
		const height = 1 + rand() ** 2 * 8;
		add(
			pipe,
			[x, height * 0.36 - 0.8, z],
			[0.065, height * 0.8 + 2, 0.065],
			0x31261e,
		);
		add(
			fir,
			[x, 0, z],
			[height, height, height],
			i % 3 ? 0x314d35 : 0x657044,
			i,
			foliage,
		);
	}
	// Low scrub clusters around each landing
	for (let i = 0; i < 1600; i++) {
		const x = (rand() - 0.5) * 21,
			z = i % 2 ? rand() * 10 : -30 - rand() * 11;
		if (
			Math.abs(x) < 1.48 ||
			Math.hypot(x, z > 0 ? z - 14 : z + 41) > (z > 0 ? 14 : 11)
		)
			continue;
		const h = 0.12 + rand() * 0.33;
		add(
			rock,
			[x, -0.035, z],
			[h * 0.81, h * 0.53, h * 0.92],
			i % 4 ? 0x5c5b24 : 0xb17b36,
			i,
		);
	}
	// Distant interlocking ridges with fractal relief and aerial perspective.
	for (let level = 0; level < 3; level++) {
		const g = new T.PlaneGeometry(360, 90, 180, 42);
		const pos = g.attributes.position;
		const tint = [];
		for (let i = 0; i < pos.count; i++) {
			const x = pos.getX(i),
				z = pos.getY(i);
			let y = -51 - level * 4;
			for (let k = 1; k < 64; k *= 2)
				y +=
					(Math.abs(
						Math.sin((x * 0.046 + level) * k + Math.sin(z * 0.058 * k)) *
							Math.cos(z * 0.043 * k),
					) *
						21) /
					k;
			pos.setXYZ(i, x, y - 6, z - 88 - level * 56);
			tint.push(
				1,
				1,
				1,
				Math.max(0, Math.min(1, (-y - 18) / 20)) * (1 - level * 0.37),
			);
		}
		g.setAttribute("color", new T.Float32BufferAttribute(tint, 4));
		g.computeVertexNormals();
		group.add(
			new T.Mesh(
				g,
				new T.MeshLambertMaterial({
					color: 0x132c2f,
					transparent: true,
					vertexColors: true,

					depthWrite: false,
				}),
			),
		);
	}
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
	return { group, dish, beacon, wind };
}
