import { test, expect } from "vitest";
import { next } from "./navigation";
test("navigation and interruption", () => {
	expect(next("ridge", "enter")).toBe("crossing");
	expect(next("crossing", "enter")).toBe("crossing");
	expect(next("ridge", "enter", true)).toBe("station");
	expect(next("crossing", "skip")).toBe("station");
	expect(next(next("crossing", "back"), "skip")).toBe("ridge");
	expect(next("station", "reset")).toBe("ridge");
});
