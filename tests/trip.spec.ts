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
		await page.getByText("Back to ridge", { exact: false }).click();
		await enter.click();
		await page.keyboard.press("Escape");
		await enter.click();
		await expect(page.getByText("DRISHTI", { exact: false })).toBeVisible({
			timeout: 17000,
		});
		await page.waitForTimeout(500);
		await page.screenshot({ path: "test-results/end" + width + ".png" });
		await page.getByText("Reset view").click();
		await page.emulateMedia({ reducedMotion: "reduce" });
		await enter.click();
		await expect(page.getByText("DRISHTI", { exact: false })).toBeVisible({
			timeout: 1500,
		});
	});
test("no WebGL", async ({ page }) => {
	await page.addInitScript(() => {
		HTMLCanvasElement.prototype.getContext = () => null;
	});
	await page.goto("/");
	await page.getByText("View work").click();
	await expect(page.getByText("DRISHTI", { exact: false })).toBeVisible();
	await expect(page.locator('a[href^="mailto:"]')).toBeVisible();
});
