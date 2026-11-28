import { defineEcConfig } from "astro-expressive-code";

export default defineEcConfig({
	themes: ["github-dark"],
	tabWidth: 2,
	// File names on the code frames are set in the site's Inter. The open
	// file's tab is marked in the lesson's category color, like its headings,
	// instead of the theme's fixed coral.
	styleOverrides: {
		uiFontFamily: "var(--font-sans)",
		frames: {
			editorActiveTabIndicatorTopColor: "var(--accent)",
		},
	},
});
