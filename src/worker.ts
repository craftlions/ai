import { cf, finalize } from "@astrojs/cloudflare/fetch";
import { astro, FetchState } from "astro/fetch";

export default {
	async fetch(request, env, ctx) {
		const state = new FetchState(request);

		// Static files come straight from the ASSETS binding.
		const asset = await cf(state, env, ctx);
		if (asset) return asset;

		try {
			return finalize(state, await astro(state));
		} catch (error) {
			// In dev mode, Astro throws NoMatchingStaticPathFound for locked doors
			// excluded from getStaticPaths(). Render our 404 page instead so the
			// Sealed Door view and custom Dev Bar stay usable while testing dates.
			if (
				import.meta.env.DEV &&
				error instanceof Error &&
				error.name === "NoMatchingStaticPathFound"
			) {
				const notFoundUrl = new URL("/404", request.url);
				const notFoundState = new FetchState(new Request(notFoundUrl, request));
				const response = await astro(notFoundState);
				return new Response(response.body, {
					status: 404,
					headers: response.headers,
				});
			}
			throw error;
		}
	},
} satisfies ExportedHandler<Env>;
