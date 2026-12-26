import { expect, test } from "vitest";
import { galaxy } from "./galaxy";

test("sky follows travel in either direction without jumps at orbit boundaries", () => {
	const { update, eclipse, islands, sky } = galaxy(() => 0.5);
	const sample = (position: number) => ({
		...update(position, 0, 0, 0, false),
	});
	const home = sample(0);
	for (let i = 1; i < 6; i++) {
		const left = sample(i - 0.001),
			right = sample(i + 0.001);
		expect(left.stars).toBeCloseTo(right.stars, 4);
		expect(left.tilt).toBeCloseTo(right.tilt, 4);
	}
	sample(5);
	expect(eclipse.visible).toBe(true);
	const atlas = islands.material.opacity;
	const voyager = sky.material.uniforms.voyager.value;
	expect(voyager.z).toBe(0);
	sample(5.65);
	expect(voyager.z).toBeGreaterThan(0);
	expect(voyager.z).toBeLessThan(1);
	const end = sample(6);
	expect(voyager.z).toBe(1);
	expect(end.stars).toBeLessThan(home.stars);
	expect(islands.material.opacity).toBeGreaterThan(atlas);
	expect(eclipse.visible).toBe(false);
	expect(sample(0)).toEqual(home);
	expect(voyager.z).toBe(0);
});
