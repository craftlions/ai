import { ADVENT_YEAR, TOTAL_DOORS } from "./advent";
import { sitePath } from "./paths";

export const OG_WIDTH = 1200;
export const OG_HEIGHT = 630;

export interface OgImage {
	path: string;
	alt: string;
}

export const calendarOgImage: OgImage = {
	path: sitePath("/og.png"),
	alt: `Advent of AI ${ADVENT_YEAR} by craftlions ai: ${TOTAL_DOORS} practical AI engineering lessons, one door a day from December 1 to ${TOTAL_DOORS}.`,
};

export function doorOgImage(day: number, title: string): OgImage {
	return {
		path: sitePath(`/og/${day}.png`),
		alt: `Door ${day} of Advent of AI ${ADVENT_YEAR}: ${title}`,
	};
}

export function sealedOgImage(day: number): OgImage {
	return {
		path: sitePath(`/og/sealed/${day}.png`),
		alt: `Door ${day} of Advent of AI ${ADVENT_YEAR}, sealed until December ${day} at 00:00 UTC.`,
	};
}
