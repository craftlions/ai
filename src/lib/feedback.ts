import { ADVENT_YEAR } from "./advent";

export const FEEDBACK_VOTES = ["yes", "no"] as const;
export const FEEDBACK_LEVELS = [
	"too-basic",
	"about-right",
	"too-advanced",
] as const;

export type FeedbackVote = (typeof FEEDBACK_VOTES)[number];
export type FeedbackLevel = (typeof FEEDBACK_LEVELS)[number];

export const FEEDBACK_VOTE_LABELS: Record<FeedbackVote, string> = {
	yes: "Yes",
	no: "No",
};

export const FEEDBACK_LEVEL_LABELS: Record<FeedbackLevel, string> = {
	"too-basic": "Too basic",
	"about-right": "About right",
	"too-advanced": "Too advanced",
};

export const FEEDBACK_STORAGE_KEY = `advent-of-ai-${ADVENT_YEAR}:feedback`;

export const FEEDBACK_ERROR = "That didn't go through. Try again in a moment.";
