import { addWeather } from "./weather";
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
				z = -p.getY(i);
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
	// A granite escarpment between the pine line and the far snow panorama.
	const massif = new T.PlaneGeometry(510, 122, 520, 100);
	const pts = massif.attributes.position;
	const tones = [];
	for (let i = 0; i < pts.count; i++) {
		const x = pts.getX(i),
			z = -pts.getY(i);
		let y =
			8 +
			13 * Math.cos(x * 0.042) +
			11 * Math.sin(0.095 * x) -
			Math.abs(z - 8 * Math.sin(x * 0.091)) * 0.94 +
			11 * Math.exp(-(((x + 91) / 29) ** 2));
		for (let k = 1; k <= 32; k *= 2) {
			y -=
				(Math.abs(
					Math.sin(
						x * k * 0.164 + 0.42 * Math.sin(z * 0.085 * k) + z * k * 0.034,
					),
				) *
					6) /
				k;
		}
		pts.setXYZ(i, x, y, z - 228);
	}
	// Filter isolated spikes at the grid scale while retaining large ridgelines.
	const heights = Array.from({ length: pts.count }, (_, i) => pts.getY(i));
	for (let i = 1; i < pts.count - 1; i++) {
		if (i % 521 === 0 || i % 521 === 520) continue;
		pts.setY(i, (heights[i - 1] + 2 * heights[i] + heights[i + 1]) / 4);
	}
	massif.computeVertexNormals();
	// Wind scours steep faces. Broken snow lines collect on the shelves.
	for (let i = 0; i < pts.count; i++) {
		const x = pts.getX(i),
			y = pts.getY(i),
			z = pts.getZ(i);
		const facing = massif.attributes.normal.getY(i);
		const fleck = Math.sin(x * 1.63 + z * 0.56) + Math.cos(z * 1.14 - x * 0.71);
		const snow =
			T.MathUtils.smoothstep(y + 9 * facing + fleck * 2, 11, 23) *
			T.MathUtils.smoothstep(facing, 0.32, 0.79);
		const band = 0.74 + 0.18 * Math.sin(y * 2.1 - x * 0.42) + 0.08 * fleck;
		tones.push(
			0.27 * band + snow * 0.72,
			0.3 * band + snow * 0.67,
			0.34 * band + snow * 0.63,
		);
	}
	massif.setAttribute("color", new T.Float32BufferAttribute(tones, 3));
	const cragMaterial = new T.MeshLambertMaterial({
		map: stone,
		vertexColors: true,
		fog: false,
		emissive: 0x3c5367,
	});
	// Snow fills cracks, so its albedo should not inherit dark granite pores.
	cragMaterial.onBeforeCompile = (shader) => {
		shader.fragmentShader = shader.fragmentShader.replace(
			"#include <map_fragment>",
			`
 #include <map_fragment>
 float cover = smoothstep(.28,.8,vColor.r);
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.74,.8,.86),cover*.82);
 `,
		);
	};
	for (let i = 0; i < pts.count; i++)
		massif.attributes.uv.setXY(
			i,
			pts.getX(i) * 0.033,
			pts.getY(i) * 0.029 - pts.getZ(i) * 0.013,
		);
	group.add(new T.Mesh(massif, cragMaterial));
	const haze = makeMist(group, rand);
	// An offset radio gallery bridges the service core and the stair tower.
	const slate = 0x233239,
		amber = 0xf69738;
	function box(
		x: number,
		y: number,
		z: number,
		w: number,
		h: number,
		d: number,
		c = iron,
		m: T.Material = metal,
	) {
		add(cube, [x, y, z], [w, h, d], c, 0, m);
	}
	function balcony(x: number, y: number, z: number, w: number) {
		box(x, y, z - 0.5, w, 0.21, 1.25, slate);
		for (let j = 0; j <= Math.ceil(w); j++)
			box(x - w / 2 + (w * j) / Math.ceil(w), y + 0.55, z, 0.048, 1.1, 0.05);
		for (const h of [0.45, 0.75, 1.08]) box(x, y + h, z, w, 0.04, 0.04);
	}
	const glass = glow.clone();
	glass.onBeforeCompile = (shader) => {
		shader.vertexShader =
			"varying vec2 pane;\n" +
			shader.vertexShader.replace(
				"#include <begin_vertex>",
				"#include <begin_vertex>\n pane=uv;",
			);
		shader.fragmentShader =
			"varying vec2 pane;\n" +
			shader.fragmentShader.replace(
				"#include <color_fragment>",
				`#include <color_fragment>
float edge=sin(3.14159*pane.x)*sin(3.14159*pane.y);
diffuseColor.rgb *= (0.34+0.86*edge)*(.75+.45*pane.y);
diffuseColor.rgb+=vec3(.08,.13,.14)*smoothstep(.67,.78,pane.y);`,
			);
	};
	function glazing(x: number, y: number, z: number, count: number, h: number) {
		box(x, y, z, count * 0.74 + 0.22, h + 0.22, 0.22, slate);
		for (let i = 0; i < count; i++) {
			const center = x + (i - (count - 1) * 0.5) * 0.74;
			const lit = i % 7 !== 0 && i % 9 !== 0;
			box(
				center,
				y,
				z + 0.12,
				0.669,
				h,
				0.045,
				lit ? [0xffc567, 0xffde93, 0xd98839][i % 3] : 0x38515a,
				glass,
			);
			box(center, y + h * 0.28, z + 0.16, 0.69, 0.052, 0.055, slate);
			if (lit) box(center, y - h * 0.39, z + 0.16, 0.65, 0.18, 0.05, 0x804024);
		}
	}
	// Stone foundation and ribbed ochre equipment hall
	box(0, 1.08, -39, 9.2, 2.25, 9.5, 0xb2aca2, rubble);
	box(-0.5, 3.64, -39, 7.2, 4.62, 9.6, slate);
	for (let i = 0; i < 33; i++)
		box(
			-4 + i * 0.22,
			3.68,
			-34.17,
			0.208,
			4.68,
			0.15,
			i % 4 ? copper : 0xb4532b,
		);
	glazing(-1.23, 4.5, -34, 7, 1.05);
	for (const x of [-3.95, -2.6, 1.72]) box(x, 3, -33.98, 0.16, 6, 0.24);
	// Oversailing glass lookout with a chamfered roof and angled struts
	box(-2.1, 6.02, -38, 10, 0.45, 8.8, slate);
	box(-2.1, 6.32, -38, 9.8, 0.26, 8.4, linen);
	box(-2.1, 7.58, -38.1, 9.45, 2.45, 7.9, slate);
	glazing(-2.1, 7.64, -34.09, 12, 1.84);
	box(-2.1, 8.84, -38, 10.5, 0.24, 9.1);
	box(-2.1, 9, -38, 10.56, 0.12, 9.15, copper);
	box(-2.1, 9.23, -38, 9.6, 0.34, 8.4, slate);
	balcony(-2.1, 6.08, -32.94, 10.12);
	for (const x of [-6.68, -5.32, -3.93, -2.48, -1.03, 0.42, 1.87]) {
		wire([Math.max(x, -3.96), 2.6, -34.4], [x, 5.9, -33.21], 0.108, iron);
		box(x, 7.59, -33.82, 0.11, 2.3, 0.2);
	}
	// Tall, narrow stair and antenna house with a split roofline
	box(3.87, 5.48, -38.16, 3.43, 11, 6.6, copper);
	for (let i = 0; i < 16; i++)
		box(2.27 + i * 0.21, 5.46, -34.82, 0.037, 10.9, 0.085, 0x782e1a);
	box(3.87, 10.99, -38, 3.9, 0.32, 7.4, slate);
	box(3.87, 10.45, -38, 3.5, 0.55, 6.62, linen);
	glazing(3.86, 9.6, -34.77, 4, 0.85);
	for (let i = 0; i < 2; i++) glazing(3.92, 2.68 + i * 1.42, -34.72, 2, 0.48);
	balcony(4, 5.42, -33.65, 3.82);
	// Vertical weathered station identification panel
	const sign = document.createElement("canvas");
	sign.width = 512;
	sign.height = 512;
	const ctx = sign.getContext("2d");
	if (ctx) {
		ctx.fillStyle = "#9d3f21";
		ctx.fillRect(0, 0, 512, 512);
		ctx.textAlign = "center";
		ctx.fillStyle = "#f3dfb8";
		ctx.font = "bold 290px Arial";
		ctx.fillText("07", 256, 327);
		ctx.font = "bold 46px monospace";
		ctx.fillText("S T A T I O N", 256, 408);
		const map = new T.CanvasTexture(sign);
		map.colorSpace = T.SRGBColorSpace;
		const plate = new T.Mesh(
			new T.PlaneGeometry(2.46, 2.46),
			new T.MeshBasicMaterial({ map }),
		);
		plate.position.set(3.91, 7.54, -34.73);
		group.add(plate);
	}
	for (const x of [2.35, 5.43]) {
		wire([x, 0.24, -34.52], [x, 10.91, -34.52], 0.085, iron);
		for (let i = 1; i < 10; i++)
			add(pipe, [x, i, -34.52], [0.12, 0.063, 0.12], linen);
	}
	// A vented generator shed and a separate heat exhaust
	box(-5.28, 1.71, -37, 3.65, 3.56, 5.39, iron);
	box(-5.28, 3.57, -37, 4, 0.24, 6, copper);
	for (let j = 0; j < 14; j++)
		box(-5.21, 1.1 + j * 0.135, -34.28, 2.9, 0.063, 0.21, 0x657170);
	for (const x of [-7.6, -8.15]) {
		add(drum, [x, 3.35, -38], [0.232, 6.7, 0.232], iron);
		for (let i = 0; i < 6; i++)
			add(drum, [x, 1.6 + i, -38], [0.26, 0.12, 0.26], i > 3 ? copper : slate);
		wire([x, 2, -38], [-6, 2, -38], 0.19);
	}
	// Entry enclosure, canopy, bracing and guide lights
	for (const side of [-1, 1])
		box(side * 1.34, 1.54, -33.74, 0.53, 3.1, 1.13, slate);
	box(0, 2.72, -33.74, 2.28, 0.78, 1.13, slate);
	box(0, 1.2, -34, 2.45, 2.48, 0.05, 0xffdf9c, glow);
	for (const side of [-1, 1])
		box(side * 1.055, 1.16, -33.57, 0.045, 2.32, 0.82, 0x975626, metal);
	box(0, 3.15, -33.06, 4.28, 0.19, 2.72, iron);
	box(0, 3.26, -33.06, 4.39, 0.1, 2.82, copper);
	for (const side of [-1, 1]) {
		box(side * 1.47, 1.52, -32.94, 0.19, 3, 0.35, copper);
		wire([side * 1.5, 1.98, -33], [side * 1.5, 3.1, -31.85], 0.061);
		box(side * 1.36, 1.84, -32.77, 0.057, 0.57, 0.06, amber, glow);
	}
	// Surface-mounted copper utilities and insulated shutoffs at the airlock.
	for (const sign of [-1, 1]) {
		for (let i = 0; i < 2; i++) {
			const x = sign * (1.86 + i * 0.23);
			wire([x, 0.14, -33.76], [x, 3.76, -33.76], 0.074, i ? linen : copper);
			wire([x, 3.76, -33.76], [x, 3.76, -34.36], 0.074, i ? linen : copper);
			for (const y of [0.4, 1.32, 2.24, 3.54])
				add(pipe, [x, y, -33.76], [0.096, 0.076, 0.096], iron);
		}
		box(sign * 1.2, 1.39, -33.04, 0.23, 0.52, 0.19, iron);
		box(sign * 1.2, 1.5, -32.93, 0.14, 0.051, 0.01, 0x9cffc3, glow);
		for (const y of [0.22, 0.75, 1.83, 2.26])
			box(sign * 0.989, y, -33, 0.11, 0.19, 0.08, iron);
	}
	const marking = document.createElement("canvas");
	marking.width = 1024;
	marking.height = 128;
	const label = marking.getContext("2d");
	if (label) {
		label.fillStyle = "#222a2b";
		label.fillRect(0, 0, 1024, 128);
		label.fillStyle = "#ffdfa1";
		label.font = "bold 75px monospace";
		label.textAlign = "center";
		label.fillText("07   /   RADIO RELAY", 512, 90);
		const texture = new T.CanvasTexture(marking);
		texture.colorSpace = T.SRGBColorSpace;
		const nameplate = new T.Mesh(
			new T.PlaneGeometry(1.97, 0.246),
			new T.MeshBasicMaterial({ map: texture }),
		);
		nameplate.position.set(0, 2.84, -33.105);
		group.add(nameplate);
	}
	const porch = new T.PointLight(0xffb25e, 5.8, 4);
	porch.position.set(0, 2.57, -32.38);
	group.add(porch);
	// Dish bearing and roof utilities
	add(drum, [-2, 9.67, -39], [1.69, 0.52, 1.69], iron);
	add(drum, [-2, 10.21, -39], [0.99, 0.88, 0.99], linen);
	wire([-2.72, 10.35, -39], [-2, 12, -39], 0.19);
	wire([-1.28, 10.35, -39], [-2, 12, -39], 0.19);
	for (const x of [-6.44, -5.91, -5.35]) {
		wire([x, 9, -37.4], [x, 12.8 + (x + 6) * 2, -37.4], 0.038);
	}
	for (let i = 0; i < 10; i++) {
		const y = 11.14 + i * 0.59,
			w = 0.47 - i * 0.032;
		for (const side of [-1, 1]) {
			wire(
				[4 + side * w, y, -39],
				[4 + side * (w - 0.032), y + 0.59, -39],
				0.041,
				i % 4 < 2 ? copper : linen,
			);
			wire(
				[4 + side * w, y, -39],
				[4 - side * (w - 0.032), y + 0.59, -39],
				0.022,
				iron,
			);
		}
	}
	wire([4, 16.92, -39], [4, 17.93, -39], 0.054);
	for (let i = 0; i < 3; i++)
		wire([3.28, 14 + i * 0.88, -39], [4.72, 14 + i * 0.88, -39], 0.04);
	// Sagging utility lines from the mast
	for (const x of [-6.44, 5.6]) {
		const end = x < 0 ? 11.87 : 11.14;
		const point = (u: number): Point => [
			4 + (x - 4) * u,
			15.74 + (end - 15.74) * u - 1.15 * Math.sin(Math.PI * u),
			-39 + u * 1.6,
		];
		for (let j = 0; j < 20; j++)
			wire(point(j / 20), point((j + 1) / 20), 0.019);
	}
	const doors = [new T.Group(), new T.Group()];
	group.add(...doors);
	for (const x of [-0.53, 0.53]) {
		parent = doors[x < 0 ? 0 : 1];
		add(cube, [x, 1.17, -33.13], [1.04, 2.34, 0.13], 0x6c786d);
		add(cube, [x, 1.64, -33.05], [0.68, 0.45, 0.06], 0x17272a);
		for (let j = 0; j < 7; j++)
			add(cube, [x, 0.34 + j * 0.062, -33.05], [0.65, 0.03, 0.05], iron);
		add(cube, [x * 0.33, 1, -33.02], [0.06, 0.41, 0.09], linen);
	}
	parent = group;
	add(cube, [0, 2.65, -33.08], [1.86, 0.095, 0.14], 0xffbd63, 0, glow);
	const beacon = new T.Mesh(
		new T.SphereGeometry(0.16),
		new T.MeshBasicMaterial({ color: 0xff4511 }),
	);
	beacon.position.set(4, 18, -39);
	group.add(beacon);
	parent = dish;
	dish.position.set(-2, 12, -39);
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
		mesh.castShadow = m !== glow && m !== glass;
		mesh.receiveShadow = true;
		parent.add(mesh);
	}
	return {
		doors,
		weather: addWeather(group, rand),
		group,
		dish,
		beacon,
		haze,
		wind,
	};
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
