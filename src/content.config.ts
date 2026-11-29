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

export const CATEGORY_ACCENT = {
	prompting: "sky",
	agents: "purple",
	tooling: "coral",
	models: "lavender",
	patterns: "mint",
	finale: "cream",
} as const satisfies Record<DoorCategory, string>;

export type CategoryAccent = (typeof CATEGORY_ACCENT)[DoorCategory];

const doors = defineCollection({
	loader: glob({ pattern: "[0-9][0-9].md", base: "./src/content/doors" }),
	schema: z.object({
		day: z.number().int().min(1).max(24),
		title: z
			.string()
			.min(1)
			.transform((title) => title.replaceAll(" — ", "\u00a0— ")),
		summary: z.string().min(1),
		category: z.enum(DOOR_CATEGORIES),
		readingTime: z.string().default("3 min read"),
		takeaway: z.string().min(1),
		credits: z
			.array(
				z.object({
					name: z.string().min(1),
					url: z.url().optional(),
				}),
			)
			.default([]),
	}),
});

export const collections = { doors };
