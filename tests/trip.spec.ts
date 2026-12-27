test("no WebGL", async ({ page }) => {
	await page.addInitScript(() => {
		HTMLCanvasElement.prototype.getContext = () => null;
	});
	await page.goto("/");
	await page.getByText("Explore portfolio").click();
	await expect(page.getByRole("heading", { name: "Education" })).toBeVisible();
	await page.locator('nav a[href="#contact"]').click();
	await expect(page.locator("footer")).toBeVisible();
});
for (const width of [1440, 390])
	test("chapter routes " + width, async ({ page }) => {
		await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
		await page.goto("/#projects/lecture");
		await expect(
			page.getByText("A teaching assistant for recorded lectures"),
		).toBeVisible();
		await page.getByText("How it works").click();
		await expect(page.getByText(/The pipeline turns/)).toBeVisible();
		await page.getByText("Lexora", { exact: true }).click();
		await expect(page).toHaveURL(/#projects\/lexora/);
		await page.goBack();
		await expect(
			page.getByText("A teaching assistant for recorded lectures"),
		).toBeVisible();
		const header = page.locator("header");
		await expect(header.locator('a[href="#overview"]')).toHaveCount(0);
		if (width === 390) await header.locator(".menu").click();
		const origin = header.getByRole("link", { name: "Origin", exact: true });
		await origin.click();
		await expect(page).toHaveURL(/#origin$/);
		await expect(page.locator(".signature")).toBeVisible();
		await expect(header.locator('a[href="#origin"]')).toHaveAttribute(
			"aria-current",
			"page",
		);
		await expect(header.locator(".menu")).toHaveAttribute(
			"aria-expanded",
			"false",
		);
		for (const title of [
			"Education",
			"Projects",
			"Skills",
			"Experience",
			"Certifications",
			"Contact",
		]) {
			if (width === 390)
				await page.getByText("Menu +", { exact: true }).click();
			await page.locator("nav").getByText(title, { exact: true }).click();
			await expect(
				page.getByRole("heading", { name: title, exact: true }),
			).toBeVisible();
			expect(
				await page
					.locator("section.copy")
					.evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
			).toBeTruthy();
		}
		await expect(page.locator("footer a")).toHaveCount(4);
		await page.locator('footer a[href="#origin"]').click();
		await expect(page.getByText(/Begin expedition/)).toBeVisible();
	});
test("project exhibits and keyboard return", async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await page.goto("/#projects");
	for (const name of ["DRISHTI", "Lecture AI", "Lexora", "BEYOND"]) {
		await page.locator(".tabs").getByText(name, { exact: true }).click();
		await page.locator(".exhibit").click();
		const d = page.getByRole("dialog");
		await expect(d).toBeVisible();
		await expect(d.locator(".pipeline li")).toHaveCount(4);
		await expect(d.locator(".pipeline a")).toHaveAttribute(
			"href",
			/github.com.*\/blob\//,
		);
		if (name === "DRISHTI") {
			await d.getByRole("slider").press("Home");
			await expect(d.getByText(/APPROACH/)).toBeVisible();
		}
		if (name === "Lecture AI") {
			await d.getByText(/14:00/).click();
			await expect(d.getByText(/file extension/)).toBeVisible();
		}
		if (name === "Lexora") {
			await d.getByText("Payment").click();
			await expect(d.getByText("45 days")).toBeVisible();
		}
		if (name === "BEYOND") {
			await d.getByText("Phone").click();
			await expect
				.poll(() =>
					d.locator("img").evaluate((el: HTMLImageElement) => el.naturalWidth),
				)
				.toBeGreaterThan(0);
		}
		await page.keyboard.press("Escape");
		await expect(page.locator(".exhibit")).toBeFocused();
	}
});
test("origin hover follows pointer and respects Motion off", async ({
	page,
}) => {
	await page.goto("/");
	await page.getByText(/Begin expedition/).waitFor();
	const name = page.locator(".signature");
	await name.hover();
	await expect(name).not.toHaveCSS("transform", "none");
	await page.getByText("Motion on").click();
	const box = await name.boundingBox();
	if (!box) throw Error("Name missing");
	await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
	await expect(name).toHaveCSS("transform", "none");
});
test("station map, service inquiry and sound controls", async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await page.goto("/");
	await expect(page.getByText("Hire me")).toBeInViewport();
	const resume = await page.request.get("/Ekjot-Singh.pdf");
	expect(resume.headers()["content-type"]).toContain("application/pdf");
	await page.getByRole("button", { name: "EKO flight log" }).click();
	await page
		.getByRole("dialog")
		.getByText(/Contact/)
		.click();
	await page.getByRole("button", { name: "Dashboard" }).click();
	await expect(page.locator("a.primary")).toHaveAttribute(
		"href",
		/Dashboard%20inquiry/,
	);
	await expect(page.locator("footer")).toBeInViewport();
	await page.getByText("Audio off").click();
	await page.getByText("Audio on").click();
	await expect(page.getByText("Audio off")).toBeVisible();
});
import { test, expect } from "@playwright/test";
for (const width of [390, 1440])
	test("flight, skip and reduced motion " + width, async ({ page }) => {
		await page.setViewportSize({ width, height: 844 });
		const errors: string[] = [];
		page.on("pageerror", (e) => errors.push(e.message));
		await page.goto("/");
		await page.waitForFunction(() =>
			document.querySelector(".locator")?.textContent?.includes("Origin"),
		);
		await page.locator(".steps .primary").click();
		await expect(page.locator(".flight")).toBeVisible();
		await expect(page.locator("h1")).toHaveText("Education", {
			timeout: 12000,
		});
		await page.locator(".steps .primary").click();
		await page.keyboard.press("Escape");
		await expect(page.locator("h1")).toHaveText("Projects");
		await page.emulateMedia({ reducedMotion: "reduce" });
		await page.locator(".steps .primary").click();
		await expect(page.locator("h1")).toHaveText("Skills");
		expect(errors).toEqual([]);
	});
test("gentle camera controls and cockpit exit", async ({ page }) => {
	const errors: string[] = [];
	page.on("pageerror", (e) => errors.push(e.message));
	page.on("console", (m) => {
		if (m.type() === "error") errors.push(m.text());
	});
	await page.goto("/#projects");
	const enter = page.getByRole("button", { name: "Cockpit", exact: true });
	await expect(enter).toBeVisible();
	await page.mouse.move(1000, 350);
	await expect(page.locator("#scan")).toBeVisible();
	await page.mouse.down();
	await page.mouse.move(1110, 360, { steps: 6 });
	await page.mouse.up();
	await page.mouse.wheel(0, -180);
	await page.getByRole("button", { name: "Reset camera" }).click();
	await enter.click();
	await expect(page.getByText("Pilot view")).toBeVisible();
	const display = page.locator("#orientation");
	await expect(display).toContainText("0\u00b0");
	await expect(page.locator(".instruments")).not.toContainText("?");
	await expect(display).toContainText("FOV 44");
	await page.mouse.wheel(0, -350);
	await expect(display).not.toContainText("FOV 44");
	await page.getByRole("button", { name: "Recenter", exact: true }).click();
	await expect(display).toContainText("FOV 44");
	await expect(
		page.getByRole("button", { name: "Dock", exact: true }),
	).toHaveCount(0);
	await page.keyboard.press("Escape");
	await expect(enter).toBeVisible();
	expect(errors).toEqual([]);
});

test("select Atlas on the miniature orbit map", async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	const errors: string[] = [];
	page.on("console", (msg) => {
		if (msg.text().includes("Shader Error")) errors.push(msg.text());
	});
	await page.goto("/");
	await expect(page.locator(".locator")).toContainText("Origin", {
		timeout: 12000,
	});
	await page.getByRole("button", { name: "EKO flight log" }).click();
	await page.getByRole("button", { name: "Set course for Atlas" }).click();
	await expect(page).toHaveURL(/#certifications$/);
	await expect(page.getByRole("dialog")).toHaveCount(0);
	await expect(page.locator(".flight")).toBeVisible();
	await page.keyboard.press("Escape");
	await expect(
		page.getByRole("heading", { name: "Certifications" }),
	).toBeVisible();
	expect(errors).toEqual([]);
});

test("printable overview bypasses WebGL and links directly to work", async ({
	page,
}) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await page.goto("/#overview");
	await expect(page.locator("canvas")).toHaveCount(0);
	await expect(page.getByText(/Open Source Contribution Intern/)).toBeVisible();
	await page.locator('a[href="#projects/lecture"]').click();
	await expect(
		page.getByText("A teaching assistant for recorded lectures"),
	).toBeVisible();
	await page.goBack();
	await expect(page.getByText("Selected projects")).toBeVisible();
});
test("internship email, contact footer and keyboard access", async ({
	page,
	context,
}) => {
	await context.grantPermissions(["clipboard-read", "clipboard-write"]);
	await page.setViewportSize({ width: 390, height: 844 });
	await page.goto("/#contact");
	const internship = page.getByRole("button", { name: "ML internship" });
	await internship.focus();
	await page.keyboard.press("Enter");
	const link = page.locator("a.primary");
	await expect(link).toHaveAttribute("href", /Machine%20learning%20internship/);
	await expect(link).not.toHaveAttribute("href", /Budget/);
	await page.getByRole("button", { name: "Copy email" }).click();
	await expect(page.getByText("Copied", { exact: true })).toBeVisible();
	await expect(
		page.locator("footer a.resume,footer a[href*=pdf]"),
	).toHaveAttribute("href", /Ekjot-Singh.pdf/);
});
test("mobile exploration and overview text", async ({ browser }) => {
	const page = await browser.newPage({
		viewport: { width: 390, height: 844 },
		hasTouch: true,
		reducedMotion: "reduce",
	});
	await page.goto("/");
	const explore = page.getByRole("button", { name: "Explore", exact: true });
	await explore.tap();
	const kepler = page.getByRole("button", { name: "Fly to Kepler" });
	await kepler.tap();
	await expect(page).toHaveURL(/#projects$/);
	await expect(kepler).toHaveAttribute("aria-current", "step");
	await expect(page.locator(".copy")).toBeHidden();
	const reset = page.getByRole("button", { name: "Reset camera" });
	expect(
		await reset.evaluate((el) => Math.min(el.clientWidth, el.clientHeight)),
	).toBeGreaterThanOrEqual(44);
	await page.keyboard.press("Escape");
	await expect(page.locator(".copy")).toBeVisible();
	await page.goto("/#overview");
	await expect(page.locator(".overview")).not.toContainText("?");
	await page.close();
});
test("Explore survives flights, skip, map and history until Return", async ({
	page,
}) => {
	await page.goto("/");
	const button = (name: string) =>
		page.getByRole("button", { name, exact: true });
	await button("Explore").click();
	await button("Fly to Genesis").click();
	await expect(page.locator(".flight")).toBeVisible();
	await page.keyboard.press("Escape");
	await expect(button("Return")).toBeVisible();
	await expect(page.locator(".copy")).toBeHidden();
	await button("EKO flight log").click();
	await button("Set course for Atlas").click();
	await expect(button("Return")).toBeVisible({ timeout: 12000 });
	await expect(page.locator(".copy")).toBeHidden();
	await page.locator('header a[href="#contact"]').click();
	await expect(page).toHaveURL(/#contact$/);
	await page.goBack();
	await expect(page).toHaveURL(/#certifications$/);
	await expect(button("Return")).toBeVisible();
	await button("Return").click();
	await expect(
		page.getByRole("heading", { name: "Certifications" }),
	).toBeVisible();
});

test("pinch zooms the scene without picking and reset restores framing", async ({
	browser,
}) => {
	const page = await browser.newPage({
		viewport: { width: 390, height: 844 },
		hasTouch: true,
		reducedMotion: "reduce",
	});
	// Read the actual camera transform uploaded to WebGL, independent of pixel noise.
	await page.addInitScript(() => {
		const gl = WebGL2RenderingContext.prototype;
		const views = new WeakSet<WebGLUniformLocation>();
		gl.getUniformLocation = new Proxy(gl.getUniformLocation, {
			apply(fn, self, args) {
				const location = Reflect.apply(fn, self, args);
				if (location && args[1] === "viewMatrix") views.add(location);
				return location;
			},
		});
		gl.uniformMatrix4fv = new Proxy(gl.uniformMatrix4fv, {
			apply(fn, self, args) {
				if (views.has(args[0]))
					Object.assign(window, { viewDepth: args[2][14] });
				return Reflect.apply(fn, self, args);
			},
		});
	});
	await page.goto("/");
	await page.getByRole("button", { name: "Explore", exact: true }).tap();
	const cdp = await page.context().newCDPSession(page);
	const pinch = async (
		type: "touchStart" | "touchMove" | "touchEnd",
		distance: number,
	) => {
		await cdp.send("Input.dispatchTouchEvent", {
			type,
			touchPoints: distance
				? [
						{ x: 195 - distance, y: 230, id: 1 },
						{ x: 195 + distance, y: 230, id: 2 },
					]
				: [],
		});
	};
	const depth = () =>
		page.evaluate(() => (window as Window & { viewDepth: number }).viewDepth);
	await expect.poll(depth).toBeCloseTo(-13, 2);
	await pinch("touchStart", 45);
	await pinch("touchMove", 120);
	await pinch("touchEnd", 0);
	await expect(page.getByText("Exit cockpit")).toBeHidden();
	await expect.poll(depth).toBeGreaterThan(-12);
	await page.getByRole("button", { name: "Reset camera" }).tap();
	await expect.poll(depth).toBeCloseTo(-13, 2);
	await page.close();
});

test("opening yields to user input and never repeats in the tab", async ({
	page,
}) => {
	await page.goto("/");
	await expect(page.locator("main")).toHaveClass(/opening/, { timeout: 12000 });
	await page.getByRole("link", { name: /View work/ }).click();
	await expect(page).toHaveURL(/#projects$/);
	await page.locator('header a[href="#origin"]').click();
	await page.reload();
	await expect(page.locator(".explore")).toBeVisible();
	await expect(page.locator("main")).not.toHaveClass(/opening/);
});
