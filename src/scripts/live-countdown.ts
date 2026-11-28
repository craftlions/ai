const SECOND_MS = 1_000;
const MINUTE_MS = 60 * SECOND_MS;
const HOUR_MS = 60 * MINUTE_MS;
const DAY_MS = 24 * HOUR_MS;

function pad2(n: number): string {
	return String(n).padStart(2, "0");
}

/**
 * Formats a remaining duration as `HH:MM:SS` when under 24 hours,
 * or `Xd HH:MM:SS` when 1 or more days remain.
 */
export function formatClockRemaining(msRemaining: number): string {
	const clamped = Math.max(0, Math.floor(msRemaining / SECOND_MS) * SECOND_MS);
	const days = Math.floor(clamped / DAY_MS);
	const hours = Math.floor((clamped % DAY_MS) / HOUR_MS);
	const minutes = Math.floor((clamped % HOUR_MS) / MINUTE_MS);
	const seconds = Math.floor((clamped % MINUTE_MS) / SECOND_MS);
	const clock = `${pad2(hours)}:${pad2(minutes)}:${pad2(seconds)}`;
	return days > 0 ? `${days}d ${clock}` : clock;
}

/**
 * The clock's server-rendered text, shown until the script takes over.
 * `daysRemaining` counts calendar days to the target's date, so the time
 * left is more than `daysRemaining - 1` whole days and at most
 * `daysRemaining`; the whole-day part is `daysRemaining - 1`.
 */
export function formatClockPlaceholder(daysRemaining: number): string {
	return daysRemaining > 1 ? `${daysRemaining - 1}d --:--:--` : "--:--:--";
}

/**
 * Computes the effective "now" in UTC milliseconds.
 * When `simulatedDateIso` is set (dev bar or ADVENT_DATE override), uses that
 * calendar date combined with the real current UTC time-of-day so the HH:MM:SS
 * clock still ticks live every second.
 */
export function effectiveNowMs(simulatedDateIso: string | null): number {
	const realNow = new Date();
	if (!simulatedDateIso) return realNow.getTime();
	const parts = simulatedDateIso.split("-").map(Number);
	const year = parts[0];
	const month = parts[1];
	const day = parts[2];
	if (!year || !month || !day) return realNow.getTime();
	return Date.UTC(
		year,
		month - 1,
		day,
		realNow.getUTCHours(),
		realNow.getUTCMinutes(),
		realNow.getUTCSeconds(),
		realNow.getUTCMilliseconds(),
	);
}

/**
 * Shows a countdown group's finished parts in place of its pending ones,
 * or the other way round. The server renders the pending parts, so the
 * page reads as a countdown until a clock here says otherwise.
 */
function setFinished(group: HTMLElement, finished: boolean): void {
	if (group.hasAttribute("data-finished") === finished) return;
	group.toggleAttribute("data-finished", finished);
	for (const part of group.querySelectorAll<HTMLElement>(
		"[data-countdown-pending]",
	)) {
		part.hidden = finished;
	}
	for (const part of group.querySelectorAll<HTMLElement>(
		"[data-countdown-finished]",
	)) {
		part.hidden = !finished;
	}
}

/**
 * Activates all `[data-countdown-target]` elements on the page.
 * Each element carries:
 * - `data-countdown-target`: ISO UTC timestamp (e.g. `2026-12-13T00:00:00Z`)
 * - `data-countdown-base` (optional): simulated `YYYY-MM-DD` date when not using system date
 * - `data-countdown-prefix` (optional): text prepended before the clock (e.g. `in `)
 * - `data-countdown-done` (optional): fallback text when timer hits 00:00:00
 *
 * A clock inside a `[data-countdown-group]` also finishes its group: at
 * zero, the group's `[data-countdown-pending]` parts hide and its
 * `[data-countdown-finished]` parts, rendered `hidden`, show. That is how a
 * page says a door is opening instead of holding a clock at zero, which
 * also covers a page loaded after its moment from a stale build or cache.
 *
 * A group that shows no clock names its moment itself, with
 * `data-countdown-until` and, in development, `data-countdown-base`.
 *
 * The clocks stop when the page is hidden for good or put in the
 * back/forward cache, and start again if it is shown from there.
 */
export function startLiveCountdowns(): void {
	const nodes = Array.from(
		document.querySelectorAll<HTMLElement>("[data-countdown-target]"),
	);
	const clocklessGroups = Array.from(
		document.querySelectorAll<HTMLElement>(
			"[data-countdown-group][data-countdown-until]",
		),
	);
	if (nodes.length === 0 && clocklessGroups.length === 0) return;

	function remainingMs(targetIso: string, simulatedDate: string | null) {
		return Date.parse(targetIso) - effectiveNowMs(simulatedDate);
	}

	function update() {
		for (const node of nodes) {
			const targetIso = node.getAttribute("data-countdown-target");
			if (!targetIso) continue;
			const remaining = remainingMs(
				targetIso,
				node.getAttribute("data-countdown-base"),
			);
			if (Number.isNaN(remaining)) continue;
			const prefix = node.getAttribute("data-countdown-prefix") ?? "";
			const done = node.getAttribute("data-countdown-done") ?? "00:00:00";
			const finished = remaining <= 0;

			node.textContent = finished
				? done
				: `${prefix}${formatClockRemaining(remaining)}`;

			const group = node.closest<HTMLElement>("[data-countdown-group]");
			if (group) setFinished(group, finished);
		}

		for (const group of clocklessGroups) {
			const remaining = remainingMs(
				group.getAttribute("data-countdown-until") ?? "",
				group.getAttribute("data-countdown-base"),
			);
			if (!Number.isNaN(remaining)) setFinished(group, remaining <= 0);
		}
	}

	let interval: ReturnType<typeof setInterval> | undefined;

	function start() {
		update();
		clearInterval(interval);
		interval = setInterval(update, 1_000);
	}

	start();
	window.addEventListener("pagehide", () => clearInterval(interval));
	window.addEventListener("pageshow", (event) => {
		if (event.persisted) start();
	});
	// A background tab's timers slow down, so catch up the moment it shows.
	document.addEventListener("visibilitychange", () => {
		if (document.visibilityState === "visible") update();
	});
}
