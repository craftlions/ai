import { bindings, defineConfig } from "cf/config";

export default defineConfig({
	accountId: "1dc7f5dfd6f1830ea5b903d051c6d624",
	worker: {
		name: "ai",
		compatibilityDate: "2026-11-23",
		compatibilityFlags: ["nodejs_compat", "disable_nodejs_process_v2"],
		entrypoint: "./src/worker.ts",
		workersDev: true,
		previewUrls: true,
		placement: {
			mode: "smart",
		},
		limits: {
			cpuMs: 60000, // default is 30000 (30 seconds)
		},
		observability: {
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
			SESSION: bindings.kv({
				id: "4c9a2c8f9e294842b79f48936ae72244",
			}),
			IMAGES: bindings.images({}),
			CF_VERSION_METADATA: bindings.versionMetadata(),
			ASSETS: bindings.assets(),
		},
	},
});
