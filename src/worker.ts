import { cf, finalize } from "@astrojs/cloudflare/fetch";
import { astro, FetchState } from "astro/fetch";
import { isSitePath, sitePath } from "./lib/paths";

export default {
	async fetch(request, env, ctx) {
		const url = new URL(request.url);
		if (!isSitePath(url.pathname)) {
			const target = new URL(sitePath(url.pathname), url);
			target.search = url.search;
			return Response.redirect(target, 302);
		}

		const state = new FetchState(request);

		const asset = await cf(state, env, ctx);
		if (asset) return asset;

		return finalize(state, await astro(state));
	},
} satisfies ExportedHandler<Env>;
