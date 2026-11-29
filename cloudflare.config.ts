import { bindings, defineConfig } from "cf/config";

export default defineConfig({
	accountId: "1dc7f5dfd6f1830ea5b903d051c6d624",
	worker: {
		name: "advent-craftlions-ai",
		compatibilityDate: "2026-11-27",
		compatibilityFlags: [
			"nodejs_compat",
			"global_fetch_strictly_public",
			"temporal",
			"fetch_invalid_response_type_error",
			"no_resizable_array_buffer_in_blob",
		],
		entrypoint: "./src/worker.ts",
		workersDev: false,
		previewUrls: false,
		placement: {
			mode: "smart",
		},
		limits: {
			cpuMs: 60000,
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
		domains: ["advent.craftlions.ai"],
		env: {
			IMAGES: bindings.images({}),
			CF_VERSION_METADATA: bindings.versionMetadata(),
			ASSETS: bindings.assets(),
			FEEDBACK: bindings.d1({ name: "advent-feedback" }),
			FEEDBACK_LIMIT: bindings.rateLimit({
				namespace: "1001",
				simple: { limit: 10, period: 60 },
			}),
		},
	},
});
