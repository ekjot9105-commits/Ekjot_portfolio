import * as T from "three";

// Per-particle phase offsets keep the pass alive without a repeating burst.
export function addWeather(root: T.Group, random: () => number) {
	const phases = Array.from({ length: 1350 }, () => [
		random() * 48,
		random() * 16,
		random() * 54,
		random(),
	]);
	const positions = new T.BufferAttribute(
		new Float32Array(phases.length * 3),
		3,
	);
	const geometry = new T.BufferGeometry();
	geometry.setAttribute("position", positions);
	geometry.setAttribute(
		"size",
		new T.Float32BufferAttribute(
			phases.map((p) => p[3]),
			1,
		),
	);
	const pollen = new T.Points(
		geometry,
		new T.ShaderMaterial({
			transparent: true,
			depthWrite: false,
			vertexShader: `attribute float size; varying float alpha;
void main(){
vec4 p=modelViewMatrix*vec4(position,1.);
float d=-p.z;
gl_Position=projectionMatrix*p;
gl_PointSize=clamp((15.+size*24.)/max(1.,d),1.,8.);
alpha=(.34+size*.53)*smoothstep(.4,2.,d)*(1.-smoothstep(16.,36.,d));
}`,
			fragmentShader: `varying float alpha;
void main(){
float r=length(gl_PointCoord-.5);
gl_FragColor=vec4(1.,.86,.55,alpha*(1.-smoothstep(.1,.5,r)));
}`,
		}),
	);
	pollen.frustumCulled = false;
	root.add(pollen);
	const canvas = document.createElement("canvas");
	canvas.width = canvas.height = 128;
	const ctx = canvas.getContext("2d");
	if (!ctx) throw Error("Missing canvas");
	const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
	gradient.addColorStop(0, "#fff");
	gradient.addColorStop(0.45, "#ffffff69");
	gradient.addColorStop(1, "#ffffff00");
	ctx.fillStyle = gradient;
	ctx.fillRect(0, 0, 128, 128);
	const puff = new T.CanvasTexture(canvas);
	const steam = Array.from({ length: 16 }, () => {
		const s = new T.Sprite(
			new T.SpriteMaterial({
				map: puff,
				color: 0xfff7e5,
				transparent: true,
				depthWrite: false,
			}),
		);
		root.add(s);
		return s;
	});
	// Articulated pairs of tapered wings, with a glide between flaps.
	const wing = new T.BufferGeometry();
	wing.setAttribute(
		"position",
		new T.Float32BufferAttribute(
			[
				0, 0, 0.16, 0.49, 0.14, 0, 0, 0, -0.16, 0.49, 0.14, 0, 0.94, 0.04,
				-0.19, 0, 0, -0.16,
			],
			3,
		),
	);
	const feathers = new T.MeshBasicMaterial({
		color: 0x253234,
		side: T.DoubleSide,
	});
	const flock = Array.from({ length: 8 }, () => {
		const bird = new T.Group();
		for (const side of [-1, 1]) {
			const mesh = new T.Mesh(wing, feathers);
			mesh.scale.x = side;
			bird.add(mesh);
		}
		root.add(bird);
		return bird;
	});
	return (t: number) => {
		phases.forEach(([x, y, z, s], i) => {
			positions.setXYZ(
				i,
				24 - ((x + t * (0.44 + s * 0.53)) % 48),
				y - 3 + 0.53 * Math.sin(t * 0.8 + z) + 0.25 * Math.cos(x + t * 1.2),
				z - 44 + 0.48 * Math.cos(t * 0.47 + y),
			);
		});
		positions.needsUpdate = true;
		steam.forEach((s, i) => {
			const p = (t * 0.183 + i / steam.length) % 1;
			s.position.set(
				-8.15 - 6 * p * p,
				6.66 + 5 * p + 0.24 * Math.sin(i) * p,
				-38 + Math.sin(i + t) * p,
			);
			s.scale.setScalar(0.46 + 3.5 * p);
			s.material.opacity = 0.58 * Math.sin(Math.PI * p) ** 0.7 * (1 - p);
		});
		flock.forEach((b, i) => {
			const a = t * 0.071 + i * 0.041;
			b.position.set(
				-39 + 23 * Math.sin(a),
				12 + Math.sin(a * 3 + i) * 1.6 + i * 0.45,
				-65 + 17 * Math.cos(a) - i * 2,
			);
			b.rotation.y = a + 1.57;
			b.rotation.z = 0.23 * Math.sin(a + i);
			const flap =
				Math.sin(t * 5.6 + i) * Math.max(0, Math.sin(t * 1.28 + i)) * 0.64;
			b.children[0].rotation.z = -flap;
			b.children[1].rotation.z = flap;
		});
	};
}
