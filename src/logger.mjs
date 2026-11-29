import json from "astro/logger/json";
import node from "astro/logger/node";

export default (config) =>
	import.meta.env?.PROD ? json(config) : node(config);
