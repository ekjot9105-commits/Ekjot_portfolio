import { create } from "zustand";
import { chapters, projects } from "./content";
export type Place = "ridge" | "crossing" | "station";
export const next = (
	place: Place,
	event: "enter" | "skip" | "back" | "reset",
	instant = false,
): Place => {
	if (event === "back" || event === "reset") return "ridge";
	if (event === "skip") return place === "crossing" ? "station" : place;
	return place === "ridge" ? (instant ? "station" : "crossing") : place;
};
export function route(hash: string) {
	const [slug, item] = hash.slice(1).split("/");
	const room = chapters.findIndex((n) => n.toLowerCase() === slug);
	return {
		room,
		project:
			room === 1
				? Math.max(
						0,
						projects.findIndex((p) => p.slug === item),
					)
				: 0,
		place: room < 0 ? ("ridge" as const) : ("station" as const),
	};
}
const current = () =>
	route(typeof location === "undefined" ? "" : location.hash);
export const useTrip = create<{
	place: Place;
	intro: boolean;
	serial: number;
	room: number;
	project: number;
}>(() => ({ ...current(), intro: false, serial: 0 }));
function sync(intro = false) {
	useTrip.setState((s) => ({ ...current(), intro, serial: s.serial + 1 }));
}
if (typeof window !== "undefined")
	window.addEventListener("hashchange", () => sync());
export function go(
	event: Parameters<typeof next>[1],
	instant = false,
	intro = false,
) {
	const place = next(useTrip.getState().place, event, instant);
	if (place === "crossing") {
		useTrip.setState({ place });
		return;
	}
	const hash = place === "ridge" ? "#ridge" : "#education";
	if (hash !== location.hash) history.pushState(null, "", hash);
	sync(intro);
}

export function travel(hash: string) {
	history.pushState(null, "", hash);
	sync(true);
}
export function settle() {
	useTrip.setState({ intro: false });
}
