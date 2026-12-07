/**
 * The Package Finder engine: matches a need written in plain English or French against the
 * catalogue, with no model and no network call.
 *
 * Words of the request are matched against the terms of each concept (src/data/finder-concepts.json);
 * packages weigh the concepts they answer (src/data/packages.json). A concept few packages answer
 * counts more than a common one. Every result keeps the words that brought it, to be shown.
 *
 * Term syntax: lowercase, no accents; "word*" matches a prefix; the words of a phrase may be
 * separated by up to two other words, in any order.
 */
export type Concept = { label: string; terms: string[] };
export type Entry = { name: string; title: string; concepts: Record<string, number> };
export type Reason = { label: string; words: string };
export type Match<T extends Entry = Entry> = { entry: T; score: number; reasons: Reason[] };

// Filler words of both languages. "le", "de"... are dropped before phrases are compared,
// so "page de connexion" matches the term "page connexion".
const STOPWORDS = new Set(
	('a an and are as at be by can do does for from have how i in is it its me my need of on or our should so that the their them this to we want with would you your ' +
		'au aux avec ce ces comment dans de des du elle en est et il ils je la le les leur ma mais mes mon ne nos notre nous on ou par pas pour que qui sa se ses son sur ta te tes ton tu un une veux voudrais vos votre vous besoin faut puisse peux')
		.split(' '),
);

export const normalize = (text: string) =>
	text
		.toLowerCase()
		.normalize('NFD')
		.replace(/\p{M}/gu, '')
		.replace(/[^a-z0-9]+/g, ' ')
		.trim();

type Word = { raw: string; word: string };

/** The request as words, keeping what the person typed to quote it back. */
function words(text: string): Word[] {
	return (text.match(/[\p{L}\p{N}]+/gu) ?? [])
		.map((raw) => ({ raw: raw.toLowerCase(), word: normalize(raw) }))
		.filter(({ word }) => word && !STOPWORDS.has(word));
}

const singular = (word: string) => (word.length > 3 ? word.replace(/[sx]$/, '') : word);

/** One typo: a letter missing, added, replaced, or two swapped. */
function oneEdit(a: string, b: string) {
	if (Math.abs(a.length - b.length) > 1) return false;
	let i = 0;
	while (i < a.length && a[i] === b[i]) i++;
	if (a.length === b.length) {
		return a.slice(i + 1) === b.slice(i + 1) || (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
	}
	const [short, long] = a.length < b.length ? [a, b] : [b, a];
	return short.slice(i) === long.slice(i + 1);
}

/** 1 for the word itself, less for a typo, 0 for no match. */
function wordScore(typed: string, term: string): number {
	if (term.endsWith('*')) return typed.startsWith(term.slice(0, -1)) ? 1 : 0;
	if (singular(typed) === singular(term)) return 1;
	// Typos only in long words with the same first letter: short ones are too close to each other
	return term.length >= 6 && typed[0] === term[0] && oneEdit(typed, term) ? 0.7 : 0;
}

/** Where a phrase of a term is found in the request: the positions and how exact the match is. */
function findPhrase(request: Word[], phrase: string[]) {
	let best: { at: number[]; quality: number } | undefined;
	for (let start = 0; start < request.length; start++) {
		const window = request.slice(start, start + phrase.length + 2);
		const used = new Set<number>();
		let quality = 1;
		for (const term of phrase) {
			let found = -1;
			let score = 0;
			window.forEach(({ word }, i) => {
				const s = used.has(i) ? 0 : wordScore(word, term);
				if (s > score) [found, score] = [i, s];
			});
			if (found < 0) break;
			used.add(found);
			quality = Math.min(quality, score);
		}
		if (used.size === phrase.length && (!best || quality > best.quality)) {
			best = { at: [...used].map((i) => start + i).sort((a, b) => a - b), quality };
		}
	}
	return best;
}

export function createFinder<T extends Entry>(entries: T[], concepts: Record<string, Concept>) {
	const compiled = Object.entries(concepts).map(([id, concept]) => ({
		id,
		label: concept.label,
		// The stopwords of a term are dropped like those of the request
		phrases: concept.terms.map((term) => term.split(' ').filter((w) => !STOPWORDS.has(w))).filter((p) => p.length),
		rarity: Math.log(1 + entries.length / Math.max(1, entries.filter((e) => id in e.concepts).length)),
	}));

	return function find(text: string, limit = 5): Match<T>[] {
		const request = words(text.slice(0, 500));
		if (!request.length) return [];

		const hits = compiled.flatMap((concept) => {
			let best: { at: number[]; quality: number } | undefined;
			for (const phrase of concept.phrases) {
				const found = findPhrase(request, phrase);
				if (!found) continue;
				const value = (f: { at: number[]; quality: number }) => f.quality * (1 + 0.5 * (f.at.length - 1));
				if (!best || value(found) > value(best)) best = found;
			}
			// A longer phrase says more than a single word
			return best ? [{ ...concept, at: best.at, strength: best.quality * (1 + 0.5 * (best.at.length - 1)) }] : [];
		});

		const flat = ` ${normalize(text)} `;
		const matches = entries.map((entry) => {
			const found = hits.filter((hit) => entry.concepts[hit.id]);
			let score = found.reduce((sum, hit) => sum + entry.concepts[hit.id] * hit.rarity * hit.strength, 0);
			const reasons = found
				.sort((a, b) => entry.concepts[b.id] * b.rarity - entry.concepts[a.id] * a.rarity)
				.map((hit) => ({ label: hit.label, words: hit.at.map((i) => request[i].raw).join(' ') }));
			// A package called by its Composer name is what was asked for
			if (flat.includes(` pollora ${normalize(entry.name)} `)) {
				score += 100;
				reasons.unshift({ label: 'package name', words: `pollora/${entry.name}` });
			}
			return { entry, score, reasons: reasons.slice(0, 3) };
		});

		const top = Math.max(0, ...matches.map((m) => m.score));
		return matches
			.filter((m) => m.score > 0 && m.score >= top * 0.3)
			.sort((a, b) => b.score - a.score)
			.slice(0, limit);
	};
}
