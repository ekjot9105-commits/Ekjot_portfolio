import { create } from "zustand";
export type Place = "ridge" | "crossing" | "station";
export const next = (
	place: Place,
	event: "enter" | "skip" | "back" | "reset",
	instant = false,
): Place => {
	if (event === "reset" || event === "back") return "ridge";
	if (event === "skip") return place === "crossing" ? "station" : place;
	return place === "ridge" ? (instant ? "station" : "crossing") : place;
};
export const useTrip = create<{ place: Place; serial: number }>(() => ({
	place: "ridge",
	serial: 0,
}));
export function go(event: Parameters<typeof next>[1], instant = false) {
	useTrip.setState(({ place, serial }) => ({
		place: next(place, event, instant),
		serial: serial + Number(event === "reset" || event === "back"),
	}));
}
