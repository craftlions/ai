import cloudflare from "@astrojs/cloudflare";
import { defineConfig, fontProviders, svgoOptimizer } from "astro/config";
import expressiveCode from "astro-expressive-code";
import browserslist from "browserslist";
import { browserslistToTargets } from "lightningcss";
import { adventDevPlugin } from "./src/dev/advent-dev-plugin";

// Browser support comes from the "browserslist" field in package.json.
const targets = browserslistToTargets(browserslist());

// Vite minifies CSS for build.cssTarget, not for css.lightningcss.targets.
// Left unset, it falls back to Vite's own older Baseline snapshot and lowers
// modern CSS such as nesting and light-dark() again. build.cssTarget takes
// esbuild-style names like "safari17.5", so convert the same targets.
const esbuildNames: Record<string, string> = {
	chrome: "chrome",
	edge: "edge",
	firefox: "firefox",
	opera: "opera",
	safari: "safari",
	ios_saf: "ios",
};
const cssTarget = Object.entries(targets).flatMap(([browser, version]) => {
	const name = esbuildNames[browser];
	return name && version
		? [`${name}${version >> 16}.${(version >> 8) & 0xff}`]
		: [];
});

export default defineConfig({
	site: "https://craftlions.ai",
	adapter: cloudflare({
		// Sharp optimizes images at build time. Images on on-demand pages go
		// through the IMAGES binding at runtime.
		imageService: { build: "compile", runtime: "cloudflare-binding" },
	}),
	session: false,
	// Astro sets NODE_ENV before loading the config: development for astro dev,
	// production for build and preview. Dev keeps the default logger.
	...(process.env.NODE_ENV === "production" && {
		logger: { entrypoint: "./src/logger.mjs" },
	}),
	fonts: [
		{
			provider: fontProviders.fontsource(),
			name: "Inter",
			cssVariable: "--font-inter",
			weights: ["400 900"],
			styles: ["normal"],
		},
		{
			provider: fontProviders.fontsource(),
			name: "Rubik",
			cssVariable: "--font-rubik",
			weights: [800],
			styles: ["normal"],
		},
	],
	experimental: {
		contentIntellisense: true,
		svgOptimizer: svgoOptimizer(),
		chromeDevtoolsWorkspace: true,
	},
	integrations: [expressiveCode()],
	devToolbar: {
		enabled: false,
	},
	vite: {
		plugins: [adventDevPlugin()],
		css: {
			transformer: "lightningcss",
			lightningcss: { targets },
		},
		build: { cssTarget },
	},
});
