import type { ActionAPIContext } from "astro:actions";
import { ActionError, defineAction } from "astro:actions";
import { env } from "cloudflare:workers";
import { z } from "astro/zod";
import schema from "../db/schema.sql?raw";
import { getEffectiveAdventDate, TOTAL_DOORS } from "../lib/advent";
import { getOpenDoors } from "../lib/doors";
import { FEEDBACK_LEVELS, FEEDBACK_VOTES } from "../lib/feedback";

const day = z.coerce.number().int().min(1).max(TOTAL_DOORS);

let schemaReady = false;

async function feedbackDatabase(): Promise<D1Database> {
	if (!schemaReady) {
		await env.FEEDBACK.prepare(schema).run();
		schemaReady = true;
	}
	return env.FEEDBACK;
}

async function assertCanGiveFeedback(
	doorDay: number,
	context: ActionAPIContext,
): Promise<void> {
	const { success } = await env.FEEDBACK_LIMIT.limit({
		key: context.clientAddress,
	});
	if (!success) {
		throw new ActionError({ code: "TOO_MANY_REQUESTS" });
	}

	const openDoors = await getOpenDoors(context, getEffectiveAdventDate());
	if (!openDoors.has(doorDay)) {
		throw new ActionError({ code: "NOT_FOUND" });
	}
}

export const server = {
	feedback: {
		vote: defineAction({
			accept: "form",
			input: z.object({ day, vote: z.enum(FEEDBACK_VOTES) }),
			handler: async (input, context) => {
				await assertCanGiveFeedback(input.day, context);
				const id = crypto.randomUUID();
				const database = await feedbackDatabase();
				await database
					.prepare(
						"INSERT INTO feedback (id, day, vote, version) VALUES (?, ?, ?, ?)",
					)
					.bind(id, input.day, input.vote, env.CF_VERSION_METADATA.id)
					.run();
				return { id };
			},
		}),
		level: defineAction({
			accept: "form",
			input: z.object({
				day,
				id: z.uuid(),
				level: z.enum(FEEDBACK_LEVELS),
			}),
			handler: async (input, context) => {
				await assertCanGiveFeedback(input.day, context);
				const database = await feedbackDatabase();
				await database
					.prepare(
						"UPDATE feedback SET level = ? WHERE id = ? AND day = ? AND level IS NULL",
					)
					.bind(input.level, input.id, input.day)
					.run();
				return { level: input.level };
			},
		}),
	},
};
