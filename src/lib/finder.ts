/**
 * The Package Finder engine: matches a need written in plain English or French against the
 * catalogue, with no model and no network call.
 *
 * Words of the request are matched against the terms of each concept (src/data/finder-concepts.json);
 * packages weigh the concepts they answer (src/data/packages.json). A concept few packages answer
 * counts more than a common one. src/data/finder-language.json holds what is not about a package:
 * how a refusal is worded, which needs no package covers, which words are too vague to be sure.
 *
 * Term syntax: lowercase, no accents; "word*" matches a prefix; the words of a phrase may be
 * separated by up to two other words, in any order.
 */
export type Concept = { label: string; terms: string[] };
export type Entry = {
	name: string;
	aliases?: string[];
	concepts: Record<string, number>;
	/** Already in every project: ranks behind a more specific answer */
	base?: boolean;
};
export type Language = {
	negations: string[];
	/** Refuse only when they open a clause ("not AI search"), not inside one ("it is not secure") */
	openingNegations: string[];
	/** Verbs between a refusal and its object ("without building a REST API") */
	fillers: string[];
	notNegations: string[];
	clauseBreaks: string[];
	commonWords: string[];
	/** A word that means something else after some others ("plus vite" is not Vite) */
	homonyms: { word: string; after: string[]; means: string }[];
	vagueWords: string[];
	/** Two subjects said together mean something neither says alone ("AI" and "code") */
	combinations: { terms: string[]; with: string[]; means: string; not: string }[];
	uncovered: { label: string; terms: string[]; unless?: string[] }[];
};
export type Match<T extends Entry = Entry> = { entry: T; score: number };
export type Answer<T extends Entry = Entry> = {
	matches: Match<T>[];
	/** Needs of the request that no package covers */
	uncovered: string[];
	/** false when the first match only rests on a vague or misspelt word */
	sure: boolean;
};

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

const singular = (word: string) => (word.length > 3 ? word.replace(/[sx]$/, '') : word);

/** Typing mistakes between two words: letters missing, added, replaced, or two neighbours swapped. */
function distance(a: string, b: string) {
	let before: number[] = [];
	let previous = Array.from({ length: b.length + 1 }, (_, j) => j);
	for (let i = 1; i <= a.length; i++) {
		const row = [i];
		for (let j = 1; j <= b.length; j++) {
			row[j] = Math.min(row[j - 1] + 1, previous[j] + 1, previous[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
			if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) row[j] = Math.min(row[j], before[j - 2] + 1);
		}
		[before, previous] = [previous, row];
	}
	return previous[b.length];
}

const swapped = (a: string, b: string) => a.length === b.length && distance(a, b) === 1 && [...a].sort().join() === [...b].sort().join();

/** Whether a word the engine does not know is a misspelling of a term word. */
function misspells(typed: string, term: string) {
	const squeeze = (word: string) => word.replace(/(.)\1+/g, '$1');
	if (term.length >= 4 && squeeze(typed) === squeeze(term)) return true;
	// Four letters or fewer are too close to each other: only two swapped letters ("slwo")
	if (term.length < 5) return term.length === 4 && typed[0] === term[0] && swapped(typed, term);
	if (typed[0] !== term[0] && !swapped(typed.slice(0, 2), term.slice(0, 2))) return false;
	const allowed = term.length >= 9 ? 2 : 1;
	return Math.abs(typed.length - term.length) <= allowed && distance(typed, term) <= allowed;
}

type Token = { word: string; clause: number; negated: boolean };
type Found = { at: number[]; quality: number };

export function createFinder<T extends Entry>(entries: T[], concepts: Record<string, Concept>, language: Language) {
	const split = (term: string) => term.split(' ').filter((w) => !STOPWORDS.has(w));
	const compile = (terms: string[]) => terms.map(split).filter((p) => p.length);

	const compiled = Object.entries(concepts).map(([id, concept]) => ({
		id,
		phrases: compile(concept.terms),
		rarity: Math.log(1 + entries.length / Math.max(1, entries.filter((e) => id in e.concepts).length)),
	}));
	const uncovered = language.uncovered.map((need) => ({ ...need, phrases: compile(need.terms) }));
	const combinations = language.combinations.map((c) => ({ ...c, phrases: compile(c.terms), others: compile(c.with) }));
	const names = entries.map((entry) => compile([normalize(entry.name), ...(entry.aliases ?? [])]));
	const breaks = new Set(language.clauseBreaks);
	const negations = language.negations.map((n) => n.split(' '));
	const negationWords = new Set(['without', 'sans', 'pas', 'no', 'not']);
	const vague = new Set(language.vagueWords);

	// A word that is written correctly is never "corrected" into another one
	const known = new Set(language.commonWords);
	const contexts = combinations.flatMap((c) => [{ phrases: c.phrases }, { phrases: c.others }]);
	for (const { phrases } of [...compiled, ...uncovered, ...contexts]) {
		for (const word of phrases.flat()) if (!word.endsWith('*')) known.add(singular(word));
	}

	/** 1 for the word itself, less for a typo, 0 for no match. */
	function wordScore(typed: string, term: string): number {
		const prefix = term.endsWith('*');
		const word = prefix ? term.slice(0, -1) : term;
		if (prefix ? typed.startsWith(word) : singular(typed) === singular(word)) return 1;
		if (!typed || known.has(singular(typed))) return 0;
		// Both as typed and in the singular: "ajaxx" is "ajax", not a plural of it
		if (!prefix) return misspells(typed, word) || misspells(singular(typed), singular(word)) ? 0.7 : 0;
		// A misspelt beginning: compare as many letters as the stem has, give or take one
		return word.length >= 6 && [-1, 0, 1].some((d) => misspells(typed.slice(0, word.length + d), word)) ? 0.7 : 0;
	}

	/** Where a phrase is found in the request: the positions and how exact the match is. */
	function findPhrase(tokens: Token[], phrase: string[]): Found | undefined {
		let best: Found | undefined;
		const keep = (found: Found) => {
			if (!best || found.quality > best.quality) best = found;
		};
		for (let start = 0; start < tokens.length; start++) {
			const window = tokens.slice(start, start + phrase.length + 2);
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
			if (used.size === phrase.length) keep({ at: [...used].map((i) => start + i).sort((a, b) => a - b), quality });
			// Two words glued into one ("bruteforce")
			if (phrase.length === 2 && window.length) {
				const glued = wordScore(window[0].word, phrase.join(''));
				if (glued) keep({ at: [start], quality: glued });
			}
		}
		return best;
	}

	/** A longer phrase says more than a single word. */
	const strength = (found: Found) => found.quality * (1 + 0.5 * (found.at.length - 1));
	function strongest(tokens: Token[], refused: Token[], phrases: string[][]) {
		let best: Found | undefined;
		for (const phrase of phrases) {
			// A term that holds the negation itself ("without reloading") reads the request as typed
			const found = findPhrase(phrase.some((w) => negationWords.has(w)) ? tokens : refused, phrase);
			if (found && (!best || strength(found) > strength(best))) best = found;
		}
		return best;
	}

	/** The request as words, with their clause and whether the person refuses them. */
	function read(text: string): Token[] {
		const tokens: Token[] = [];
		let clause = 0;
		for (const part of text.split(/[,.;:!?()\n]+/)) {
			const words = normalize(part).split(' ').filter(Boolean);
			let refusing = 0;
			for (let i = 0; i < words.length; i++) {
				const starts = (list: string[]) => list.every((w, j) => words[i + j] === w);
				if (breaks.has(words[i])) {
					clause++;
					refusing = 0;
				}
				// "with" ends a refusal but stays in the same clause ("a contact form with upload")
				if (words[i] === 'with' || words[i] === 'avec') refusing = 0;
				let marker = negations.filter(starts).sort((a, b) => b.length - a.length)[0];
				if (!marker && i === 0 && language.openingNegations.includes(words[i])) marker = [words[i]];
				if (marker && !language.notNegations.some((n) => starts(n.split(' ')))) {
					// The marker stays readable, the two meaningful words after it are refused
					for (const word of marker) if (!STOPWORDS.has(word) || word === 'pas') tokens.push({ word, clause, negated: false });
					i += marker.length - 1;
					refusing = 2;
					continue;
				}
				if (STOPWORDS.has(words[i]) || (refusing > 0 && language.fillers.includes(words[i]))) continue;
				const homonym = language.homonyms.find((h) => h.word === words[i] && h.after.includes(words[i - 1]));
				tokens.push({ word: homonym?.means ?? words[i], clause, negated: refusing > 0 });
				refusing--;
			}
			clause++;
		}
		return tokens;
	}

	return function find(text: string, limit = 5): Answer<T> {
		const tokens = read(text.slice(0, 500));
		const refused = tokens.map((t) => (t.negated ? { ...t, word: '' } : t));
		const rejectedWords = tokens.map((t) => (t.negated ? t : { ...t, word: '' }));

		let hits = compiled.flatMap((concept) => {
			const found = strongest(tokens, refused, concept.phrases);
			return found ? [{ ...concept, ...found }] : [];
		});
		for (const { phrases, others, means, not } of combinations) {
			const one = strongest(tokens, refused, phrases);
			const other = one && strongest(tokens, refused, others);
			if (!one || !other) continue;
			hits = hits.filter((hit) => hit.id !== not);
			const concept = compiled.find((c) => c.id === means);
			if (concept && !hits.some((hit) => hit.id === means)) {
				hits.push({ ...concept, at: [...new Set([...one.at, ...other.at])], quality: Math.min(one.quality, other.quality) });
			}
		}

		// What no package covers: its clause then only yields the packages named in it
		const missing = uncovered.flatMap((need) => {
			if (need.unless?.some((id) => hits.some((hit) => hit.id === id))) return [];
			const found = strongest(tokens, refused, need.phrases);
			return found ? [{ label: need.label, clauses: found.at.map((i) => tokens[i].clause) }] : [];
		});
		const closed = new Set(missing.flatMap((need) => need.clauses));

		// What is refused as a subject ("not a security audit") also rules out the packages made for it
		const unwanted = compiled.filter(
			(concept) => !hits.some((hit) => hit.id === concept.id) && strongest(rejectedWords, rejectedWords, concept.phrases),
		);

		const flat = ` ${normalize(text)} `;
		const refusals = names.map((list) => list.flatMap((name) => findPhrase(rejectedWords, name)?.at ?? []));
		// Words that name a longer package are not a refusal of the shorter one ("Meta Box" is not "meta")
		const refusedEntry = (index: number) =>
			refusals[index].length > 0 &&
			!refusals.some((other) => other.length > refusals[index].length && refusals[index].every((i) => other.includes(i)));
		const scored = entries.flatMap((entry, index) => {
			// Refused by name ("without Redis")
			if (refusedEntry(index)) return [];
			const named = names[index].map((name) => findPhrase(refused, name)).find(Boolean);
			if (!named && unwanted.some((concept) => entry.concepts[concept.id] === 3)) return [];
			const usable = hits.filter((hit) => entry.concepts[hit.id] && (named || !hit.at.every((i) => closed.has(tokens[i].clause))));
			let score = usable.reduce((sum, hit) => sum + entry.concepts[hit.id] * hit.rarity * strength(hit), 0);
			// A package called by its Composer name is what was asked for
			const asked = flat.includes(` pollora ${normalize(entry.name)} `);
			if (asked) score += 100;
			else if (entry.base) score *= 0.6;
			const words = new Set(usable.flatMap((hit) => hit.at.map((i) => tokens[i].word)));
			const sure =
				asked || words.size > 1 || usable.some((hit) => hit.quality === 1 && hit.at.some((i) => !vague.has(tokens[i].word)));
			return score > 0 ? [{ entry, score, sure }] : [];
		});

		const top = Math.max(0, ...scored.map((m) => m.score));
		const matches = scored
			.filter((m) => m.score >= top * 0.3)
			.sort((a, b) => b.score - a.score)
			.slice(0, limit);

		return {
			matches: matches.map(({ entry, score }) => ({ entry, score })),
			uncovered: missing.map((need) => need.label),
			sure: matches[0]?.sure ?? false,
		};
	};
}
