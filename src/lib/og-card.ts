import type { CssVariable } from "astro:assets";
import type { CategoryAccent } from "../content.config";
import type { Door } from "./doors";
import { fontData } from "astro:assets";
import { env } from "cloudflare:workers";
import { render } from "takumi-js";
import wordmark from "../assets/wordmark.svg?raw";
import { formatUtcDay } from "../scripts/local-time";
import globalCss from "../styles/global.css?raw";
import layoutCss from "../styles/layout.css?raw";
import ogCss from "../styles/og.css?raw";
import {
	ADVENT_YEAR,
	getCategoryAccent,
	getDoorUnlockIso,
	TOTAL_DOORS,
} from "./advent";
import { OG_HEIGHT, OG_WIDTH } from "./og";

const PIXEL_RATIO = 2;
const CALENDAR_ROWS = 2;
const CACHE_CONTROL = "public, max-age=3600";
const FONTS = ["--font-inter", "--font-rubik"] as const;

const HTML_ESCAPES: Record<string, string> = {
	"&": "&amp;",
	"<": "&lt;",
	">": "&gt;",
	'"': "&quot;",
	"'": "&#39;",
};

const fontFiles = new Map<CssVariable, ArrayBuffer>();

const familyOf = (cssVariable: CssVariable) => cssVariable.slice(2);

const fontFamilies = `:root { ${FONTS.map(
	(cssVariable) => `${cssVariable}: ${familyOf(cssVariable)};`,
).join(" ")} }`;

const logo = wordmark
	.replace(/<\?xml[^>]*>/, "")
	.replace("<svg", '<svg class="og-logo"');

function escapeHtml(text: string): string {
	return text.replace(/[&<>"']/g, (char) => HTML_ESCAPES[char] ?? char);
}

async function loadFont(
	cssVariable: CssVariable,
	requestUrl: URL,
): Promise<ArrayBuffer> {
	const cached = fontFiles.get(cssVariable);
	if (cached) return cached;

	const file = fontData[cssVariable]
		?.flatMap((face) => face.src)
		.find((src) => src.format === "woff2");
	if (!file) {
		throw new Error(`Astro has no woff2 file for ${cssVariable}`);
	}

	const response = await env.ASSETS.fetch(new URL(file.url, requestUrl));
	if (!response.ok) {
		throw new Error(`${file.url} answered ${response.status}`);
	}
	const data = await response.arrayBuffer();
	fontFiles.set(cssVariable, data);
	return data;
}

function header(aside: string): string {
	return `<header class="cluster og-head">${logo}<p class="og-label">${aside}</p></header>`;
}

async function renderCard(
	body: string,
	requestUrl: URL,
	accent?: CategoryAccent,
): Promise<Response> {
	const fonts = await Promise.all(
		FONTS.map(async (cssVariable) => ({
			name: familyOf(cssVariable),
			data: await loadFont(cssVariable, requestUrl),
		})),
	);
	const accentAttribute = accent ? ` data-accent="${accent}"` : "";
	const png = await render(
		`<html lang="en"><body class="cover og"${accentAttribute}>${body}</body></html>`,
		{
			width: OG_WIDTH,
			height: OG_HEIGHT,
			devicePixelRatio: PIXEL_RATIO,
			css: [globalCss, layoutCss, fontFamilies, ogCss],
			fonts,
		},
	);
	return new Response(png, {
		headers: {
			"Content-Type": "image/png",
			"Cache-Control": CACHE_CONTROL,
		},
	});
}

export function renderCalendarCard(requestUrl: URL): Promise<Response> {
	const doors = Array.from({ length: TOTAL_DOORS }, (_, index) => {
		const day = index + 1;
		const finale = day === TOTAL_DOORS ? " og-door-finale" : "";
		return `<li class="og-door${finale}">${day}</li>`;
	}).join("");
	const lanes = Math.ceil(TOTAL_DOORS / CALENDAR_ROWS);

	return renderCard(
		`${header(`Dec 1&ndash;${TOTAL_DOORS}`)}
		<main class="stack centered og-body">
			<h1 class="og-title">Advent of AI <span class="og-year">${ADVENT_YEAR}</span></h1>
			<p class="og-note">${TOTAL_DOORS} practical AI engineering lessons, free to read with no sign-up.</p>
		</main>
		<ol class="og-doors" style="--lanes: ${lanes}">${doors}</ol>`,
		requestUrl,
	);
}

export function renderDoorCard(door: Door, requestUrl: URL): Promise<Response> {
	const { day, title, category, readingTime } = door.data;

	return renderCard(
		`${header(`Advent of AI ${ADVENT_YEAR}`)}
		<main class="with-sidebar centered og-door-card">
			<p class="stack og-tile"><span class="og-label">Door</span><span class="og-tile-number">${day}</span></p>
			<div class="stack og-body">
				<p class="cluster og-meta"><span class="og-chip">${escapeHtml(category)}</span><span class="og-label">${escapeHtml(readingTime)}</span></p>
				<h1 class="og-title">${escapeHtml(title)}</h1>
			</div>
		</main>`,
		requestUrl,
		getCategoryAccent(category),
	);
}

export function renderSealedCard(
	day: number,
	requestUrl: URL,
): Promise<Response> {
	return renderCard(
		`${header(`Advent of AI ${ADVENT_YEAR}`)}
		<main class="with-sidebar centered og-door-card">
			<p class="stack og-tile og-tile-sealed"><span class="og-label">Door</span><span class="og-tile-number">${day}</span></p>
			<div class="stack og-body">
				<p class="og-label">Opens at 00:00 UTC</p>
				<h1 class="og-title og-when">${formatUtcDay(getDoorUnlockIso(day))}</h1>
				<p class="og-note">A short, practical AI engineering lesson, free to read with no sign-up.</p>
			</div>
		</main>`,
		requestUrl,
	);
}
