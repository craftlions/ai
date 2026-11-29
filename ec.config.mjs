import { defineEcConfig } from "astro-expressive-code";

export default defineEcConfig({
	themes: ["github-dark"],
	tabWidth: 2,
	styleOverrides: {
		uiFontFamily: "var(--font-sans)",
		frames: {
			editorActiveTabIndicatorTopColor: "var(--accent)",
		},
	},
});
