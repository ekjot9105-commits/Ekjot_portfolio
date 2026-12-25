import { create } from "zustand";
import { chapters, projects } from "./content";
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
	};
}
const current = () =>
	route(typeof location === "undefined" ? "" : location.hash);
export const useTrip = create(() => ({ ...current(), intro: false }));
if (typeof window !== "undefined")
	window.addEventListener("hashchange", () =>
		useTrip.setState({ ...current(), intro: false }),
	);
export function travel(hash: string) {
	history.pushState(null, "", hash);
	useTrip.setState({ ...current(), intro: true });
}
export function settle() {
	useTrip.setState({ intro: false });
}
