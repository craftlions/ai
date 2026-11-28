import { bindings, defineConfig } from "cf/config";

export default defineConfig({
	accountId: "1dc7f5dfd6f1830ea5b903d051c6d624",
	worker: {
		name: "craftlions-ai",
		compatibilityDate: "2026-11-27",
		compatibilityFlags: [
			"nodejs_compat",
			// Same-zone fetch() goes over the internet, never to an origin.
			"global_fetch_strictly_public",
			// On by default from 2026-12-01. Remove it when the date moves
			// there, because workerd rejects flags that are already on.
			"temporal",
			// Spec behavior: TypeError for unparsable response heads and for
			// Blobs made from resizable ArrayBuffers.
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
