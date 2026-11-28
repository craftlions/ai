import { bindings, defineConfig } from "cf/config";

export default defineConfig({
	accountId: "1dc7f5dfd6f1830ea5b903d051c6d624",
	worker: {
		name: "ai",
		compatibilityDate: "2026-11-23",
		compatibilityFlags: ["nodejs_compat"],
		entrypoint: "./src/worker.ts",
		workersDev: false,
		previewUrls: false,
		placement: {
			mode: "smart",
		},
		limits: {
			cpuMs: 60000, // default is 30000 (30 seconds)
		},
		observability: {
			issues: {
				enabled: true,
			},
			logs: {
				enabled: true,
				invocationLogs: true,
				headSamplingRate: 1,
				persist: true,
			},
			traces: {
				enabled: true,
				persist: true,
				headSamplingRate: 1,
			},
		},
		domains: ["craftlions.ai"],
		env: {
			IMAGES: bindings.images({}),
			CF_VERSION_METADATA: bindings.versionMetadata(),
			ASSETS: bindings.assets(),
		},
	},
});
