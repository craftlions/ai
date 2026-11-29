import cloudflare from "@astrojs/cloudflare";
import { defineConfig, fontProviders, svgoOptimizer } from "astro/config";
import expressiveCode from "astro-expressive-code";
import browserslist from "browserslist";
import { browserslistToTargets } from "lightningcss";
import { doorGuardPlugin } from "./src/build/door-guard-plugin";
import { adventDevPlugin } from "./src/dev/advent-dev-plugin";

const targets = browserslistToTargets(browserslist());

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
	site: "https://advent.craftlions.ai",
	base: "/2026",
	adapter: cloudflare({
		imageService: { build: "compile", runtime: "cloudflare-binding" },
	}),
	session: false,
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
		plugins: [adventDevPlugin(), doorGuardPlugin()],
		css: {
			transformer: "lightningcss",
			lightningcss: { targets },
		},
		build: { cssTarget },
	},
});
