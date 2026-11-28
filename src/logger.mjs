import json from "astro/logger/json";
import node from "astro/logger/node";

// Only configured for production builds (see astro.config.ts). The Worker
// bundle sees import.meta.env.PROD and logs structured JSON for Workers Logs.
// astro build imports this file in plain Node, where import.meta.env is
// undefined, so the terminal output keeps the human-readable node logger.
export default (config) =>
	import.meta.env?.PROD ? json(config) : node(config);
