import type { Plugin } from "vite";

const DOOR_SOURCE = "/src/content/doors/";
const CONTENT_STORE = "\0astro:data-layer-content";

function isDoorModule(id: string): boolean {
	return id.startsWith(CONTENT_STORE) || id.includes(DOOR_SOURCE);
}

export function doorGuardPlugin(): Plugin {
	return {
		name: "advent-door-guard",
		apply: "build",
		generateBundle(_options, bundle) {
			if (this.environment.name !== "client") return;
			for (const chunk of Object.values(bundle)) {
				if (chunk.type !== "chunk") continue;
				const leak = chunk.moduleIds.find(isDoorModule);
				if (leak) {
					this.error(
						`${chunk.fileName} is a public asset but bundles ${JSON.stringify(leak)}. Door content stays on the server, so read it only in on-demand pages through src/lib/doors.ts.`,
					);
				}
			}
		},
	};
}
