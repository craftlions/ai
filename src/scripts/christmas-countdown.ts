const DAY = 86_400_000;
const formatNumber = new Intl.NumberFormat("en");

/**
 * Whole days from a calendar date to the next 25 December, 0 on Christmas
 * Day. Takes the date parts instead of a Date so the server can count in UTC
 * and the browser in the visitor's time zone. Date.UTC keeps daylight saving
 * changes out of the count.
 */
export function daysUntilChristmas(year: number, month: number, day: number) {
	const today = Date.UTC(year, month, day);
	let christmas = Date.UTC(year, 11, 25);
	if (christmas < today) christmas = Date.UTC(year + 1, 11, 25);
	return Math.round((christmas - today) / DAY);
}

/** The big number and the label under it. */
export function countdown(days: number) {
	if (days === 0) return { value: "Today", label: "is Christmas" };
	return {
		value: formatNumber.format(days),
		label: days === 1 ? "day until Christmas" : "days until Christmas",
	};
}
