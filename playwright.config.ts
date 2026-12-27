import { defineConfig } from "@playwright/test";
const release = process.env.PAGES_PREVIEW === "1";
const baseURL = release
	? "http://127.0.0.1:4196/Ekjot_portfolio/"
	: "http://127.0.0.1:4197";
export default defineConfig({
	testDir: "tests",
	workers: 1,
	use: {
		channel: "chrome",
		baseURL,
		launchOptions: { args: ["--enable-unsafe-swiftshader"] },
	},
	globalSetup: "./tests/preview.ts",
});
