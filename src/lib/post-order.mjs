/**
 * Newest first. Two posts of the same day (two releases on one date, for one) are ordered by the
 * version they announce, the higher first; a post without a version comes after one with a version.
 *
 * @param {{ data: { date: Date, version?: string } }} a
 * @param {{ data: { date: Date, version?: string } }} b
 */
export function newestFirst(a, b) {
	const byDate = b.data.date.valueOf() - a.data.date.valueOf();
	if (byDate !== 0) return byDate;
	return compareVersions(b.data.version, a.data.version);
}

/** Compares "13.46.0" with "13.45.5" part by part, as numbers; a missing version is the lowest. */
export function compareVersions(left, right) {
	if (!left || !right) return (left ? 1 : 0) - (right ? 1 : 0);
	const a = left.split('.').map(Number);
	const b = right.split('.').map(Number);
	for (let i = 0; i < Math.max(a.length, b.length); i++) {
		const diff = (a[i] ?? 0) - (b[i] ?? 0);
		if (diff !== 0) return diff;
	}
	return 0;
}
