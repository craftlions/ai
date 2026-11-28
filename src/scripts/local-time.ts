type HourCycle = "h12" | "h23";

/**
 * A moment as a short day and time, such as `Mon, Nov 30 · 19:00`. The
 * words are English like the page, while the clock can follow the reader's
 * own convention: `19:00` on a 24-hour clock, `7:00 PM` on a 12-hour one.
 */
export function formatDayAndTime(
	date: Date,
	{ timeZone, hourCycle = "h23" }: { timeZone?: string; hourCycle?: HourCycle },
): string {
	const day = new Intl.DateTimeFormat("en", {
		weekday: "short",
		month: "short",
		day: "numeric",
		timeZone,
	}).format(date);
	const time = new Intl.DateTimeFormat("en", {
		hour: hourCycle === "h23" ? "2-digit" : "numeric",
		minute: "2-digit",
		hourCycle,
		timeZone,
	}).format(date);
	return `${day} · ${time}`;
}

/** The server's text for a moment: its UTC day and time. */
export function formatUtcDayAndTime(iso: string): string {
	return `${formatDayAndTime(new Date(iso), { timeZone: "UTC" })} UTC`;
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
 * server renders the UTC day and time, so the line is right without
 * JavaScript, and a reader whose zone is UTC at that moment keeps it.
 */
export function showLocalTimes(): void {
	const hourCycle = readerHourCycle();
	for (const node of document.querySelectorAll<HTMLTimeElement>(
		"time[data-local-time]",
	)) {
		const date = new Date(node.dateTime);
		if (Number.isNaN(date.getTime()) || date.getTimezoneOffset() === 0) {
			continue;
		}
		node.textContent = `${formatDayAndTime(date, { hourCycle })} your time`;
	}
}
