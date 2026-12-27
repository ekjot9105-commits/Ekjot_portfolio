import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { email, projects } from "../src/content";

test("recruiter overview serves the current PDF and prints on one page", async ({
	page,
}) => {
	const requests: string[] = [];
	page.on("request", (r) => requests.push(r.url()));
	await page.goto("./#overview");
	const overview = page.locator(".overview");
	await expect(overview.locator("section")).toHaveCount(projects.length);
	await expect(overview.locator('a[href^="mailto:"]')).toHaveAttribute(
		"href",
		"mailto:" + email,
	);
	for (const project of projects) {
		await expect(
			overview.locator('a[href="#projects/' + project.slug + '"]'),
		).toBeVisible();
	}
	const url = new URL(
		await overview
			.locator('a[href*=".pdf"]')
			.evaluate((a: HTMLAnchorElement) => a.href),
	);
	const pdf = await page.request.get(url.href);
	expect(pdf.ok()).toBe(true);
	expect(pdf.headers()["content-type"]).toContain("application/pdf");
	const file = readFileSync("public/Ekjot-Singh.pdf");
	expect((await pdf.body()).equals(file)).toBe(true);
	expect(url.searchParams.get("v")).toBe(
		createHash("sha256").update(file).digest("hex").slice(0, 8),
	);
	await page.emulateMedia({ media: "print" });
	await page.evaluate(() => document.fonts.ready.then(() => true));
	await expect(overview.getByText("Print", { exact: true })).toBeHidden();
	for (const format of ["A4", "Letter"]) {
		const output = await page.pdf({ format });
		expect(
			output.toString("latin1").match(/\/Type\s*\/Page\b/g),
			format,
		).toHaveLength(1);
	}
	expect(
		requests.filter((url) => /World-|earth_.*jpg|moon_.*jpg/.test(url)),
	).toEqual([]);
});

// Keep software-rendered WebGL idle while exercising the recruiter path.
for (const width of [390, 1440]) {
	test("direct project and contact paths at " + width, async ({ page }) => {
		test.setTimeout(120000);
		await page.emulateMedia({ reducedMotion: "reduce" });
		await page.setViewportSize({ width, height: 844 });
		await page.goto("./#origin");
		await page.locator('.steps a[href="#projects"]').click();
		await expect(page.locator(".flight")).toHaveCount(0);
		await page.locator(".tabs").getByText("BEYOND", { exact: true }).click();
		await page.locator(".exhibit").click();
		const dialog = page.getByRole("dialog");
		for (const label of ["Origin", "Transit", "Phone"]) {
			await dialog.getByRole("button", { name: label, exact: true }).click();
			await dialog
				.locator("img")
				.evaluate((img: HTMLImageElement) => img.decode());
		}
		await page.keyboard.press("Escape");
		await page.locator(".brand").click();
		await page.locator('.steps a[href="#contact"]').click();
		await expect(page.locator(".flight")).toHaveCount(0);
		await expect(page.locator('.address a[href^="mailto:"]')).toHaveAttribute(
			"href",
			"mailto:" + email,
		);
	});
}
