import type { ChangelogEntry } from '../config/changelog';

export interface ChangelogYearGroup {
	year: string;
	entries: ChangelogEntry[];
}

function sortChangelogEntries(entries: ChangelogEntry[]) {
	return [...entries].sort((a, b) => b.date.localeCompare(a.date));
}

export function groupChangelogEntries(entries: ChangelogEntry[]): ChangelogYearGroup[] {
	const groups = new Map<string, ChangelogEntry[]>();

	for (const entry of sortChangelogEntries(entries)) {
		const year = entry.date.slice(0, 4);
		const yearEntries = groups.get(year) ?? [];
		yearEntries.push(entry);
		groups.set(year, yearEntries);
	}

	return Array.from(groups, ([year, yearEntries]) => ({
		year,
		entries: yearEntries,
	}));
}

export function getChangelogSummary(entries: ChangelogEntry[]) {
	const orderedEntries = sortChangelogEntries(entries);

	return {
		count: orderedEntries.length,
		firstDate: orderedEntries.at(-1)?.date ?? '',
		latestDate: orderedEntries[0]?.date ?? '',
	};
}

export function formatTimelineMonthDay(date: string) {
	const [, month = '', day = ''] = date.split('-');
	return `${month}.${day}`;
}
