import { test, expect } from "@playwright/test";
for (const width of [1440, 390])
	test("journey " + width, async ({ page }) => {
		await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
		await page.goto("/");
		const enter = page.getByText("Enter station", { exact: false });
		await expect(enter).toBeVisible();
		await page.waitForTimeout(700);
		await page.screenshot({ path: "test-results/ridge" + width + ".png" });
		await page.keyboard.press("Enter");
		await page.getByText("Skip crossing", { exact: false }).click();
		await page.getByRole("button", { name: /Back to ridge/ }).click();
		await enter.click();
		await page.keyboard.press("Escape");
		await enter.click();
		await expect(page.getByRole("heading", { name: "Education" })).toBeVisible({
			timeout: 17000,
		});
		await page.waitForTimeout(500);
		await page.screenshot({ path: "test-results/end" + width + ".png" });
		await page.getByRole("button", { name: /Back to ridge/ }).click();
		await page.emulateMedia({ reducedMotion: "reduce" });
		await enter.click();
		await expect(page.getByRole("heading", { name: "Education" })).toBeVisible({
			timeout: 1500,
		});
	});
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
		for (const title of [
			"Education",
			"Projects",
			"Skills",
			"Experience",
			"Certifications",
			"Contact",
		]) {
			if (width === 390) await page.getByText("Menu", { exact: true }).click();
			await page.locator("nav").getByText(title, { exact: true }).click();
			await expect(
				page.getByRole("heading", { name: title, exact: true }),
			).toBeVisible();
			expect(
				await page
					.locator("section")
					.evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
			).toBeTruthy();
		}
		await expect(page.locator("footer a")).toHaveCount(4);
		await page.locator('footer a[href="#ridge"]').click();
		await expect(page.getByText(/Enter station/)).toBeVisible();
	});
test("guided transitions, interruption and reduced motion", async ({
	page,
}) => {
	await page.goto("/#education");
	for (const chapter of [
		"Projects",
		"Skills",
		"Experience",
		"Certifications",
		"Contact",
	]) {
		await page.locator(".steps .primary").click();
		const skip = page.getByRole("button", { name: "Skip to " + chapter });
		await expect(skip).toBeVisible();
		if (chapter === "Skills") await page.keyboard.press("Escape");
		else if (chapter !== "Projects") await skip.click();
		await expect(
			page.getByRole("heading", { name: chapter, exact: true }),
		).toBeVisible({ timeout: 9000 });
	}
	await page.emulateMedia({ reducedMotion: "reduce" });
	await page.locator('nav a[href="#education"]').click();
	await page.locator(".steps .primary").click();
	await expect(page.locator(".film")).toHaveCount(0);
	await expect(
		page.getByRole("heading", { name: "Projects", exact: true }),
	).toBeVisible();
});

test("mobile vault renders moving frames and clears the stage", async ({
	page,
}) => {
	const errors: string[] = [];
	page.on("pageerror", (e) => errors.push(e.message));
	page.on("console", (m) => {
		if (/Shader Error|INVALID_OPERATION|VALIDATE_STATUS/.test(m.text()))
			errors.push(m.text());
	});
	await page.setViewportSize({ width: 390, height: 844 });
	await page.goto("/#experience");
	await page.locator("canvas").waitFor();
	await page.waitForTimeout(850);
	await page.locator(".steps .primary").click();
	const skip = page.getByRole("button", { name: "Skip to Certifications" });
	await expect(skip).toBeInViewport();
	const frame = () =>
		page
			.locator("canvas")
			.evaluate((el: HTMLCanvasElement) => el.toDataURL("image/jpeg", 0.4));
	await page.waitForTimeout(650);
	const early = await frame();
	await page.waitForTimeout(800);
	expect((await frame()) !== early).toBe(true);
	await skip.click();
	await expect(page.locator(".film")).toHaveCount(0);
	await expect(
		page.getByRole("heading", { name: "Certifications", exact: true }),
	).toBeVisible();
	expect(errors).toEqual([]);
});
test("project exhibits and keyboard return", async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await page.goto("/#projects");
	for (const name of ["DRISHTI", "Lecture AI", "Lexora", "Station 07"]) {
		await page.locator(".tabs").getByText(name, { exact: true }).click();
		await page.locator(".exhibit").click();
		const d = page.getByRole("dialog");
		await expect(d).toBeVisible();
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
		if (name === "Station 07") {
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
test("ridge hover follows pointer and respects Motion off", async ({
	page,
}) => {
	await page.goto("/");
	await page.getByText(/Enter station/).waitFor();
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
	await page.getByRole("button", { name: "EKO station map" }).click();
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
	await page.getByText("Wind off").click();
	await page.getByText("Wind on").click();
	await expect(page.getByText("Wind off")).toBeVisible();
});
