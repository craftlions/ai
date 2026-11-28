import type { IncomingMessage, ServerResponse } from "node:http";
import type { Plugin, ViteDevServer } from "vite";

const VIRTUAL_ID = "virtual:advent-dev-state";
const RESOLVED_ID = `\0${VIRTUAL_ID}`;
const ENDPOINT = "/__advent-dev/state";
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export interface AdventDevState {
	date: string | null;
	unlockAll: boolean;
}

interface StatePatch {
	date?: unknown;
	unlockAll?: unknown;
}

function readJsonBody(req: IncomingMessage): Promise<unknown> {
	return new Promise((resolve, reject) => {
		let raw = "";
		req.setEncoding("utf8");
		req.on("data", (chunk: string) => {
			raw += chunk;
			if (raw.length > 16_384) {
				reject(new Error("Payload too large"));
			}
		});
		req.on("end", () => {
			if (!raw.trim()) {
				resolve({});
				return;
			}
			try {
				resolve(JSON.parse(raw));
			} catch (err) {
				reject(err);
			}
		});
		req.on("error", reject);
	});
}

interface RunnableEnvLike {
	runner: {
		evaluatedModules: {
			getModuleById(id: string): unknown;
			invalidateModule(mod: unknown): void;
		};
	};
}

function hasRunner(env: object): env is RunnableEnvLike {
	return (
		"runner" in env &&
		typeof (env as { runner?: unknown }).runner === "object" &&
		(env as { runner?: unknown }).runner !== null
	);
}

function invalidateVirtualModule(server: ViteDevServer) {
	const timestamp = Date.now();

	for (const [name, env] of Object.entries(server.environments)) {
		const mod = env.moduleGraph.getModuleById(RESOLVED_ID);
		if (mod) {
			env.moduleGraph.invalidateModule(mod, undefined, timestamp, true);
		}
		if (hasRunner(env)) {
			const runnerMod = env.runner.evaluatedModules.getModuleById(RESOLVED_ID);
			if (runnerMod) {
				env.runner.evaluatedModules.invalidateModule(runnerMod);
			}
		}
		// Signal Astro's dev server / prerender runner to clear its route cache so
		// `getStaticPaths()` re-evaluates with the updated simulated date.
		if (name !== "client") {
			env.hot.send("astro:content-changed", {});
		}
	}
}

function sendJson(res: ServerResponse, status: number, body: unknown) {
	res.statusCode = status;
	res.setHeader("Content-Type", "application/json; charset=utf-8");
	res.setHeader("Cache-Control", "no-store");
	res.end(JSON.stringify(body));
}

/**
 * Dev-only Vite plugin powering the custom Advent Dev Bar.
 *
 * In `astro dev`, exposes a virtual module `virtual:advent-dev-state` and a
 * local endpoint at `/__advent-dev/state` so the dev bar can override the
 * simulated UTC date and unlock-all flag without touching production code or
 * requiring SSR on prerendered routes.
 *
 * In `astro build`, `devState` compiles to a constant `null` and is completely
 * dead-code eliminated.
 */
export function adventDevPlugin(): Plugin {
	let isServe = false;
	const state: AdventDevState = {
		date: null,
		unlockAll: false,
	};

	return {
		name: "advent-dev-bar",
		configResolved(config) {
			isServe = config.command === "serve";
		},
		resolveId(id) {
			if (id === VIRTUAL_ID) return RESOLVED_ID;
			return undefined;
		},
		load(id) {
			if (id !== RESOLVED_ID) return undefined;
			if (!isServe) {
				return "export const devState = null;\n";
			}
			return `export const devState = ${JSON.stringify(state)};\n`;
		},
		configureServer(server) {
			server.middlewares.use(async (req, res, next) => {
				const url = req.url?.split("?")[0];
				if (url !== ENDPOINT) {
					next();
					return;
				}

				if (req.method === "GET") {
					sendJson(res, 200, state);
					return;
				}

				if (req.method === "POST") {
					try {
						const payload = (await readJsonBody(req)) as StatePatch;

						if ("date" in payload) {
							const nextDate = payload.date;
							if (nextDate === null || nextDate === "") {
								state.date = null;
							} else if (
								typeof nextDate === "string" &&
								ISO_DATE_RE.test(nextDate)
							) {
								state.date = nextDate;
							} else {
								sendJson(res, 400, { error: "Invalid date format" });
								return;
							}
						}

						if ("unlockAll" in payload) {
							state.unlockAll = Boolean(payload.unlockAll);
						}

						invalidateVirtualModule(server);
						sendJson(res, 200, state);
					} catch {
						sendJson(res, 400, { error: "Invalid JSON payload" });
					}
					return;
				}

				sendJson(res, 405, { error: "Method not allowed" });
			});
		},
	};
}
