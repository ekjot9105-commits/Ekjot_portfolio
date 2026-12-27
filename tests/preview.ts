import type { FullConfig } from "@playwright/test";
import { preview } from "vite";

// Own the server in the test process so teardown closes it on Windows as well.
export default async function startPreview(config: FullConfig) {
	const base = config.projects[0].use.baseURL;
	if (!base) throw new Error("Preview URL missing");
	const url = new URL(base);
	const server = await preview({
		base: url.pathname,
		preview: { host: url.hostname, port: Number(url.port), strictPort: true },
	});
	return async () => {
		await server.close();
	};
}
