import type { CollectionEntry } from "astro:content";
import type { EffectiveAdventDate } from "./advent";
import { getCollection } from "astro:content";
import { isDoorUnlocked } from "./advent";

export type Door = CollectionEntry<"doors">;

interface RenderContext {
	isPrerendered: boolean;
	url: URL;
}

export async function getOpenDoors(
	page: RenderContext,
	effective: EffectiveAdventDate,
): Promise<Map<number, Door>> {
	if (page.isPrerendered) {
		throw new Error(
			`${page.url.pathname} reads doors but is prerendered. Doors open at request time, so the page needs \`export const prerender = false\`.`,
		);
	}
	const entries = await getCollection("doors", (entry) =>
		isDoorUnlocked(entry.data.day, effective),
	);
	return new Map(entries.map((entry) => [entry.data.day, entry]));
}
