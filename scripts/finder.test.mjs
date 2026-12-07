// Real requests and the package each must put first. Add a case when the finder misses one.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { createFinder } from '../src/lib/finder.ts';

const load = (file) => JSON.parse(readFileSync(new URL(`../src/data/${file}`, import.meta.url), 'utf8'));
const { packages, categories } = load('packages.json');
const concepts = load('finder-concepts.json');
const find = createFinder(packages, concepts);

const cases = {
	'Someone keeps trying passwords on my login page': ['portcullis', 'hornet'],
	'Je veux cacher wp-admin': ['portcullis'],
	'bloquer les attaques par force brute': ['portcullis'],
	'my site got hacked, find malware': ['hornet'],
	'audit de sécurité de mon WordPress': ['hornet'],
	'Mon site est lent et fait trop de requêtes SQL': ['object-cache'],
	'cache redis': ['object-cache'],
	'Store uploads on S3': ['media'],
	'mettre les images sur un bucket R2': ['media'],
	'Je veux un front Next.js avec WordPress': ['headless'],
	'Send a report every night': ['schedule'],
	'lancer une tache planifiee tous les jours': ['schedule'],
	'créer une boutique en ligne': ['woocommerce'],
	'custom post type for events': ['entity'],
	'ajouter des champs personnalisés': ['meta'],
	'I want to declare my own REST endpoint': ['wp-rest'],
	'être cité par ChatGPT': ['ai-visibility'],
	'je veux gérer mon site avec Claude': ['mcp-connector'],
	'traduire mon thème': ['i18n'],
	'debug slow queries': ['debugbar', 'object-cache'],
	'créer un nouveau projet': ['cli'],
	'securty headrs': ['hornet'],
	'pollora/option': ['option'],
};

for (const [request, expected] of Object.entries(cases)) {
	test(request, () => {
		const found = find(request).map((m) => m.entry.name);
		assert.ok(expected.includes(found[0]), `got ${found.join(', ') || 'nothing'}`);
	});
}

for (const request of ['', 'je voudrais une newsletter', 'a booking calendar', 'bonjour']) {
	test(`nothing for "${request}"`, () => assert.deepEqual(find(request), []));
}

// Words that look like a term and mean something else: these must not be suggested at all
const unwanted = {
	'my users are blocked': ['block-bindings', 'metabox'],
	'créer une commande WP-CLI': ['woocommerce'],
	'ajouter un champ au profil utilisateur': ['debugbar'],
	'automatically translate my theme': ['abilities'],
	'migration de site': ['metabox-bridge'],
};

for (const [request, rejected] of Object.entries(unwanted)) {
	test(`no ${rejected.join(', ')} for "${request}"`, () => {
		assert.deepEqual(find(request).map((m) => m.entry.name).filter((name) => rejected.includes(name)), []);
	});
}

test('every concept a package weighs exists, and every concept is used', () => {
	const used = new Set(packages.flatMap((p) => Object.keys(p.concepts)));
	assert.deepEqual([...used].filter((id) => !concepts[id]), []);
	assert.deepEqual(Object.keys(concepts).filter((id) => !used.has(id)), []);
});

test('every package has a known category', () => {
	assert.deepEqual(packages.filter((p) => !categories[p.category]).map((p) => p.name), []);
});
