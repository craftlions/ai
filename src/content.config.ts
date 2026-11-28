import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

export const DOOR_CATEGORIES = [
	"prompting",
	"agents",
	"tooling",
	"models",
	"patterns",
	"finale",
] as const;

export type DoorCategory = (typeof DOOR_CATEGORIES)[number];

/**
 * Each category owns exactly one color from the site palette.
 * Red is reserved for "now" (live dot, today); indigo is reserved for
 * pressable controls. Neither is used as a category accent.
 */
export const CATEGORY_ACCENT = {
	prompting: "orange",
	agents: "purple",
	tooling: "coral",
	models: "lavender",
	patterns: "mint",
	finale: "cream",
} as const satisfies Record<DoorCategory, string>;

export type CategoryAccent = (typeof CATEGORY_ACCENT)[DoorCategory];

const doors = defineCollection({
	loader: glob({ pattern: "**/*.md", base: "./src/content/doors" }),
	schema: z.object({
		day: z.number().int().min(1).max(25),
		title: z.string().min(1),
		summary: z.string().min(1),
		category: z.enum(DOOR_CATEGORIES),
		readingTime: z.string().default("3 min read"),
		takeaway: z.string().min(1),
	}),
});

export const collections = { doors };
