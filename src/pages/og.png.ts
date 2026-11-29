import type { APIRoute } from "astro";
import { renderCalendarCard } from "../lib/og-card";

export const prerender = false;

export const GET: APIRoute = ({ url }) => renderCalendarCard(url);
