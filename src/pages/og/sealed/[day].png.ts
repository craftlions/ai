import type { APIRoute } from "astro";
import { parseDoorDay } from "../../../lib/advent";
import { renderSealedCard } from "../../../lib/og-card";

export const prerender = false;

export const GET: APIRoute = ({ params, url }) => {
	const day = parseDoorDay(params.day);
	if (day === null) return new Response(null, { status: 404 });

	return renderSealedCard(day, url);
};
