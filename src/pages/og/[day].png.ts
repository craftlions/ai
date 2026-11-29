import type { APIRoute } from "astro";
import { getEffectiveAdventDate, parseDoorDay } from "../../lib/advent";
import { getOpenDoors } from "../../lib/doors";
import { renderDoorCard } from "../../lib/og-card";

export const prerender = false;

export const GET: APIRoute = async (context) => {
	const day = parseDoorDay(context.params.day);
	if (day === null) return new Response(null, { status: 404 });

	const openDoors = await getOpenDoors(context, getEffectiveAdventDate());
	const door = openDoors.get(day);
	if (!door) return new Response(null, { status: 404 });

	return renderDoorCard(door, context.url);
};
