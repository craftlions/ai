import type { CategoryAccent, DoorCategory } from "../content.config";
import { devState } from "virtual:advent-dev-state";
import { CATEGORY_ACCENT } from "../content.config";

export const ADVENT_YEAR = 2026;
export const TOTAL_DOORS = 25;

const DAY_MS = 86_400_000;
const ISO_DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

export interface CalendarDate {
	year: number;
	/** 1-based month (1 = January, 12 = December). */
	month: number;
	day: number;
}

export type DateSource = "dev" | "env" | "system";
export type DoorStatus = "past" | "today" | "locked";

export interface EffectiveAdventDate {
	date: CalendarDate;
	iso: string;
	source: DateSource;
	unlockAll: boolean;
}

export function getCategoryAccent(category: DoorCategory): CategoryAccent {
	return CATEGORY_ACCENT[category];
}

/** Parse a YYYY-MM-DD calendar date strictly, rejecting rollover dates like 2026-02-31. */
export function parseIsoDate(value: string): CalendarDate | null {
	const match = ISO_DATE_RE.exec(value.trim());
	if (!match) return null;
	const year = Number(match[1]);
	const month = Number(match[2]);
	const day = Number(match[3]);
	const check = new Date(Date.UTC(year, month - 1, day));
	if (
		check.getUTCFullYear() !== year ||
		check.getUTCMonth() !== month - 1 ||
		check.getUTCDate() !== day
	) {
		return null;
	}
	return { year, month, day };
}

export function formatIsoDate(date: CalendarDate): string {
	const y = String(date.year).padStart(4, "0");
	const m = String(date.month).padStart(2, "0");
	const d = String(date.day).padStart(2, "0");
	return `${y}-${m}-${d}`;
}

function getEnvAdventDate(): string | undefined {
	const envRecord =
		typeof process !== "undefined"
			? (process.env as { ADVENT_DATE?: string })
			: undefined;
	if (envRecord?.ADVENT_DATE) return envRecord.ADVENT_DATE;
	const metaEnv = import.meta.env as { ADVENT_DATE?: unknown };
	return typeof metaEnv.ADVENT_DATE === "string"
		? metaEnv.ADVENT_DATE
		: undefined;
}

/**
 * Resolves the effective UTC date used to determine which Advent doors are
 * unlocked at build time (or during `astro dev` with the Dev Bar).
 *
 * Precedence:
 * 1. Dev Bar override (`virtual:advent-dev-state`, dev only)
 * 2. `ADVENT_DATE` environment variable (`YYYY-MM-DD`, UTC)
 * 3. Current system UTC date
 */
export function getEffectiveAdventDate(): EffectiveAdventDate {
	const unlockAll = import.meta.env.DEV ? Boolean(devState?.unlockAll) : false;

	if (import.meta.env.DEV && devState?.date) {
		const parsed = parseIsoDate(devState.date);
		if (parsed) {
			return {
				date: parsed,
				iso: formatIsoDate(parsed),
				source: "dev",
				unlockAll,
			};
		}
	}

	const envRaw = getEnvAdventDate();
	if (envRaw) {
		const parsed = parseIsoDate(envRaw);
		if (parsed) {
			return {
				date: parsed,
				iso: formatIsoDate(parsed),
				source: "env",
				unlockAll,
			};
		}
	}

	const now = new Date();
	const date: CalendarDate = {
		year: now.getUTCFullYear(),
		month: now.getUTCMonth() + 1,
		day: now.getUTCDate(),
	};
	return {
		date,
		iso: formatIsoDate(date),
		source: "system",
		unlockAll,
	};
}

/** Highest door number (0..TOTAL_DOORS) unlocked naturally on `date` in UTC. */
export function getNaturalUnlockedDay(
	date: CalendarDate,
	year = ADVENT_YEAR,
): number {
	if (date.year < year) return 0;
	if (date.year > year) return TOTAL_DOORS;
	if (date.month < 12) return 0;
	return Math.min(TOTAL_DOORS, Math.max(0, date.day));
}

/** The door number scheduled to open next, or null when all 25 doors are open. */
export function getNextUnlockDay(
	date: CalendarDate,
	year = ADVENT_YEAR,
): number | null {
	const unlocked = getNaturalUnlockedDay(date, year);
	return unlocked < TOTAL_DOORS ? unlocked + 1 : null;
}

/** Today's active Advent door (1..25) during December, or null outside Dec 1–25. */
export function getTodayDoorNumber(
	date: CalendarDate,
	year = ADVENT_YEAR,
): number | null {
	if (date.year !== year || date.month !== 12) return null;
	if (date.day < 1 || date.day > TOTAL_DOORS) return null;
	return date.day;
}

export function getDoorStatus(
	doorDay: number,
	effective: EffectiveAdventDate,
	year = ADVENT_YEAR,
): DoorStatus {
	const isToday =
		effective.date.year === year &&
		effective.date.month === 12 &&
		effective.date.day === doorDay;

	if (effective.unlockAll) {
		return isToday ? "today" : "past";
	}

	const unlocked = getNaturalUnlockedDay(effective.date, year);
	if (doorDay > unlocked) return "locked";
	return isToday ? "today" : "past";
}

export function isDoorUnlocked(
	doorDay: number,
	effective: EffectiveAdventDate,
	year = ADVENT_YEAR,
): boolean {
	return getDoorStatus(doorDay, effective, year) !== "locked";
}

/** Whole UTC days remaining until `year-12-{doorDay}`. Returns 0 if already reached. */
export function daysUntilDoor(
	doorDay: number,
	date: CalendarDate,
	year = ADVENT_YEAR,
): number {
	const todayUtc = Date.UTC(date.year, date.month - 1, date.day);
	const targetUtc = Date.UTC(year, 11, doorDay);
	if (targetUtc <= todayUtc) return 0;
	return Math.round((targetUtc - todayUtc) / DAY_MS);
}

/** Exact UTC timestamp (ms) when a door unlocks (`YYYY-12-DDT00:00:00Z`). */
export function getDoorUnlockIso(doorDay: number, year = ADVENT_YEAR): string {
	const dd = String(doorDay).padStart(2, "0");
	return `${year}-12-${dd}T00:00:00Z`;
}

/** Human-readable relative open label for a future door ("opens tomorrow", "opens in 4 days"). */
export function formatDoorOpensIn(daysRemaining: number): string {
	if (daysRemaining <= 0) return "opens today";
	if (daysRemaining === 1) return "opens tomorrow";
	return `opens in ${daysRemaining} days`;
}
