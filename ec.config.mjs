import { defineEcConfig } from "astro-expressive-code";

export default defineEcConfig({
	themes: ["github-dark"],
	tabWidth: 2,
	// File names on the code frames are set in the site's Inter.
	styleOverrides: {
		uiFontFamily: "var(--font-sans)",
	},
});
