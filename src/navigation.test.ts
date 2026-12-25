import { test, expect } from "vitest";
import { route } from "./navigation";
test("orbit and archive deep links", () => {
	expect(route("#origin").room).toBe(-1);
	expect(route("#projects/lexora")).toEqual({ room: 1, project: 2 });
	expect(route("#projects/unknown").project).toBe(0);
	expect(route("#contact").room).toBe(5);
});
