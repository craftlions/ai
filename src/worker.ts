import { cf, finalize } from "@astrojs/cloudflare/fetch";
import { astro, FetchState } from "astro/fetch";

export default {
	async fetch(request, env, ctx) {
		const state = new FetchState(request);

		// Static files come straight from the ASSETS binding.
		const asset = await cf(state, env, ctx);
		if (asset) return asset;

		return finalize(state, await astro(state));
	},
} satisfies ExportedHandler<Env>;
