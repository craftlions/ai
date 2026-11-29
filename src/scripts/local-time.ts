import { effectiveNowMs } from "./live-countdown";

type HourCycle = "h12" | "h23";

const DAY_MS = 86_400_000;

interface TimeOptions {
	timeZone?: string | undefined;
	hourCycle?: HourCycle;
}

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

function formatDay(date: Date, timeZone?: string): string {
	return new Intl.DateTimeFormat("en", {
		weekday: "short",
		month: "short",
		day: "numeric",
		timeZone,
	}).format(date);
}

export function formatDayAndTime(
	date: Date,
	{ timeZone, hourCycle = "h23" }: TimeOptions,
): string {
	return `${formatDay(date, timeZone)} · ${formatTime(date, { timeZone, hourCycle })}`;
}

export function formatUtcDayAndTime(iso: string): string {
	return `${formatDayAndTime(new Date(iso), { timeZone: "UTC" })} UTC`;
}

export function formatUtcDay(iso: string): string {
	return formatDay(new Date(iso), "UTC");
}

export function formatUtcPhrase(iso: string): string {
	const date = new Date(iso);
	return `on ${formatDay(date, "UTC")} at ${formatTime(date, { timeZone: "UTC" })} UTC`;
}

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

function readerHourCycle(): HourCycle {
	const { hourCycle } = new Intl.DateTimeFormat(undefined, {
		hour: "numeric",
	}).resolvedOptions();
	return hourCycle === "h11" || hourCycle === "h12" ? "h12" : "h23";
}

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
