import { effectiveNowMs } from "./live-countdown";

type HourCycle = "h12" | "h23";

const DAY_MS = 86_400_000;

interface TimeOptions {
	timeZone?: string | undefined;
	hourCycle?: HourCycle;
}

/** A moment's clock time, such as `19:00` or `7:00 PM`. */
function formatTime(
	date: Date,
	{ timeZone, hourCycle = "h23" }: TimeOptions,
): string {
	return new Intl.DateTimeFormat("en", {
		hour: hourCycle === "h23" ? "2-digit" : "numeric",
		minute: "2-digit",
		hourCycle,
		timeZone,
	}).format(date);
}

/** A moment's day, such as `Mon, Nov 30`. */
function formatDay(date: Date, timeZone?: string): string {
	return new Intl.DateTimeFormat("en", {
		weekday: "short",
		month: "short",
		day: "numeric",
		timeZone,
	}).format(date);
}

/**
 * A moment as a short day and time, such as `Mon, Nov 30 · 19:00`. The
 * words are English like the page, while the clock can follow the reader's
 * own convention: `19:00` on a 24-hour clock, `7:00 PM` on a 12-hour one.
 */
export function formatDayAndTime(
	date: Date,
	{ timeZone, hourCycle = "h23" }: TimeOptions,
): string {
	return `${formatDay(date, timeZone)} · ${formatTime(date, { timeZone, hourCycle })}`;
}

/** The server's text for a moment: its UTC day and time. */
export function formatUtcDayAndTime(iso: string): string {
	return `${formatDayAndTime(new Date(iso), { timeZone: "UTC" })} UTC`;
}

/** The server's text for a moment inside a sentence: `on Sun, Dec 13 at 00:00 UTC`. */
export function formatUtcPhrase(iso: string): string {
	const date = new Date(iso);
	return `on ${formatDay(date, "UTC")} at ${formatTime(date, { timeZone: "UTC" })} UTC`;
}

/**
 * A moment's day said the way a person would, counted in the reader's own
 * time zone: `Today`, `Tomorrow`, a weekday within the week, and the date
 * beyond it. Counted in UTC, "tomorrow" is wrong for much of the Americas
 * and Asia-Pacific, so only the reader's clock can say it.
 */
function formatRelativeDay(
	date: Date,
	nowMs: number,
	{ inSentence = false }: { inSentence?: boolean } = {},
): string {
	const now = new Date(nowMs);
	const days = Math.round(
		(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) -
			Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())) /
			DAY_MS,
	);
	if (days === 0) return inSentence ? "today" : "Today";
	if (days === 1) return inSentence ? "tomorrow" : "Tomorrow";
	const day =
		days > 1 && days < 7
			? new Intl.DateTimeFormat("en", { weekday: "long" }).format(date)
			: formatDay(date);
	return inSentence ? `on ${day}` : day;
}

/** The reader's clock: 12-hour or 24-hour, from their locale. */
function readerHourCycle(): HourCycle {
	const { hourCycle } = new Intl.DateTimeFormat(undefined, {
		hour: "numeric",
	}).resolvedOptions();
	return hourCycle === "h11" || hourCycle === "h12" ? "h12" : "h23";
}

/**
 * Rewrites every `time[data-local-time]` in the reader's time zone. The
 * server renders the UTC moment, so the line is right without JavaScript.
 * The attribute's value picks the words:
 * - empty: the day and time, `Mon, Dec 14 · 1:00 AM your time`. A reader
 *   whose zone is UTC at that moment keeps the server's text.
 * - `time`: the clock time alone, `1:00 AM`, where the day goes without
 *   saying. A reader in UTC keeps the server's text here too.
 * - `relative`: the day as a person says it, `Tomorrow, 1:00 AM`. It is
 *   always rewritten, since the server cannot know the reader's today.
 *   `data-local-time-base` carries a simulated date in development.
 * - `phrase`: the same inside a sentence, `tomorrow at 1:00 AM` or
 *   `on Tuesday at 1:00 AM`, after the server's `on Sun, Dec 13 at 00:00 UTC`.
 *
 * A relative day goes stale at the reader's midnight, so those lines are
 * redrawn every minute and whenever the page is shown again.
 */
export function showLocalTimes(): void {
	const hourCycle = readerHourCycle();
	const nodes = Array.from(
		document.querySelectorAll<HTMLTimeElement>("time[data-local-time]"),
	);

	function render(node: HTMLTimeElement) {
		const date = new Date(node.dateTime);
		if (Number.isNaN(date.getTime())) return;
		const format = node.dataset.localTime;

		if (format === "relative" || format === "phrase") {
			const nowMs = effectiveNowMs(node.dataset.localTimeBase ?? null);
			const time = formatTime(date, { hourCycle });
			node.textContent =
				format === "phrase"
					? `${formatRelativeDay(date, nowMs, { inSentence: true })} at ${time}`
					: `${formatRelativeDay(date, nowMs)}, ${time}`;
			return;
		}

		if (date.getTimezoneOffset() === 0) return;
		node.textContent =
			format === "time"
				? formatTime(date, { hourCycle })
				: `${formatDayAndTime(date, { hourCycle })} your time`;
	}

	for (const node of nodes) render(node);

	const relative = nodes.filter(
		(node) =>
			node.dataset.localTime === "relative" ||
			node.dataset.localTime === "phrase",
	);
	if (relative.length === 0) return;
	const refresh = () => {
		for (const node of relative) render(node);
	};
	setInterval(refresh, 60_000);
	document.addEventListener("visibilitychange", () => {
		if (document.visibilityState === "visible") refresh();
	});
	window.addEventListener("pageshow", refresh);
}
