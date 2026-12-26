import { MathUtils } from "three";

// Camera offsets are in ship-relative units. Each shot blends back into
// the same orbit framing, including when the route is flown in reverse.
const shots = [
	// Earth: a wide, high return over the limb
	{ peak: 0.56, side: 0.21, height: 2.3, range: 3, roll: 0.05, lens: 5 },
	// Genesis: rise from below the engines
	{ peak: 0.42, side: -0.21, height: -3.1, range: 1, roll: -0.08, lens: 8 },
	// Kepler: track alongside the nacelles, then swing behind
	{ peak: 0.47, side: -0.72, height: 0.6, range: -1.7, roll: 0.13, lens: 13 },
	// Helios: pull back into silhouette
	{ peak: 0.63, side: 0.24, height: -1.4, range: 4.2, roll: 0.04, lens: 2 },
	// Titan: dive over the ice field
	{ peak: 0.58, side: -0.28, height: 3.4, range: 0.6, roll: -0.19, lens: 14 },
	// Atlas: cross the ring plane in a bank
	{ peak: 0.64, side: 0.32, height: -3.3, range: -0.75, roll: 0.29, lens: 10 },
	// Voyager: coast in with a slow telephoto push
	{ peak: 0.69, side: -0.4, height: 1.15, range: 2, roll: -0.05, lens: -4 },
];
export function flightShot(id: number, progress: number, guided: boolean) {
	const shot = shots[id];
	const pulse = guided
		? MathUtils.smootherstep(progress, 0.08, shot.peak) *
			(1 - MathUtils.smootherstep(progress, shot.peak, 0.94))
		: 0;
	return {
		side: pulse * shot.side,
		height: pulse * shot.height,
		range: pulse * shot.range,
		roll: pulse * shot.roll,
		lens: pulse * shot.lens,
	};
}
export function onRoute(index: number, from: number, to: number) {
	return index === to || index === Math.round(from);
}
