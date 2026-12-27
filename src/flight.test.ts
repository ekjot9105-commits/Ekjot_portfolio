import { test, expect } from "vitest";
import { flightShot, onRoute, passage } from "./flight";
test("all seven shots settle into orbit and bypass manual controls", () => {
	for (let id = 0; id < 7; id++) {
		for (const shot of [
			flightShot(id, 0, true),
			flightShot(id, 1, true),
			flightShot(id, 0.5, false),
		])
			for (const offset of Object.values(shot)) expect(offset).toBeCloseTo(0);
		expect(flightShot(id, 0.5, true).range).not.toBe(0);
	}
	expect(onRoute(3, 1, 5)).toBe(false);
	expect(onRoute(5, 1, 5)).toBe(true);
});

test("passage lights clear on arrival, skip and direct navigation", () => {
	for (let id = 0; id < 7; id++) {
		expect(passage(id, 0, true)).toBe(0);
		expect(passage(id, 1, true)).toBe(0);
		expect(passage(id, 0.5, false)).toBe(0);
		expect(
			Math.max(
				...Array.from({ length: 101 }, (_, i) => passage(id, i / 100, true)),
			),
		).toBeCloseTo(1);
	}
});
