import { defineConfig } from "@playwright/test";
export default defineConfig({
	testDir: "tests",
	workers: 1,
	use: {
		channel: "chrome",
		baseURL: "http://127.0.0.1:4173",
		launchOptions: { args: ["--enable-unsafe-swiftshader"] },
	},
	webServer: {
		reuseExistingServer: true,
		command: "npm run preview -- --host 127.0.0.1",
		url: "http://127.0.0.1:4173",
	},
});
