// Real requests and the package each must put first. Add a case when the finder misses one.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { createFinder } from '../src/lib/finder.ts';

const load = (file) => JSON.parse(readFileSync(new URL(`../src/data/${file}`, import.meta.url), 'utf8'));
const { packages, categories } = load('packages.json');
const concepts = load('finder-concepts.json');
const answer = createFinder(packages, concepts, load('finder-language.json'));
const find = (request) => answer(request).matches;

const cases = {
	'Someone keeps trying passwords on my login page': ['portcullis', 'hornet'],
	'Je veux cacher wp-admin': ['portcullis'],
	'bloquer les attaques par force brute': ['portcullis'],
	'Sign in to wp-admin with a passkey': ['portcullis'],
	'connexion par Face ID ou empreinte digitale': ['portcullis'],
	'WebAuthn security keys for editors': ['portcullis'],
	'disable comments on my site': ['comb'],
	'retirer les emoji de WordPress': ['comb'],
	nettoyage: ['comb'],
	clean: ['comb'],
	cleanup: ['comb'],
	'nettoyer mon WordPress': ['comb'],
	'remove WordPress bloat': ['comb'],
	'faire le ménage dans WordPress': ['comb'],
	'nettoyer mon site piraté': ['hornet'],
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
	'clear the cache': ['comb'],
};

for (const [request, rejected] of Object.entries(unwanted)) {
	test(`no ${rejected.join(', ')} for "${request}"`, () => {
		assert.deepEqual(find(request).map((m) => m.entry.name).filter((name) => rejected.includes(name)), []);
	});
}

// What the person refuses is left out; "without" inside a wish is not a refusal
const refusals = {
	'a shop without WooCommerce': 'woocommerce',
	'I do not want a headless site, just a faster one': 'headless',
	'accélérer le site sans Redis': 'object-cache',
};
for (const [request, rejected] of Object.entries(refusals)) {
	test(`refused: ${request}`, () => assert.ok(!find(request).some((m) => m.entry.name === rejected)));
}
test('refusing Meta Box keeps the Meta package', () => {
	const found = find('champs personnalisés typés mais sans Meta Box').map((m) => m.entry.name);
	assert.equal(found[0], 'meta');
	assert.ok(!found.includes('metabox'));
});
test('"without reloading" is a wish', () => assert.equal(find('load more posts without reloading the page')[0]?.entry.name, 'ajax'));

for (const request of ['contact form with file upload', 'SEO for Google', 'the client lost their password', 'backup my database']) {
	test(`says it is not covered: ${request}`, () => {
		const { matches, uncovered } = answer(request);
		assert.deepEqual(matches, []);
		assert.equal(uncovered.length, 1);
	});
}
test('covered needs survive next to an uncovered one', () => {
	const { matches, uncovered } = answer('protect my login page, and add a newsletter');
	assert.equal(matches[0].entry.name, 'portcullis');
	assert.equal(uncovered.length, 1);
});

test('sure of a clear word, unsure of a vague one', () => {
	assert.equal(answer('redis').sure, true);
	assert.equal(answer('upload').sure, false);
});

const typos = {
	'protect my loign page': 'portcullis',
	'woocomerce shop': 'woocommerce',
	'bruteforce atacks': 'portcullis',
	'my site is slwo': 'object-cache',
	'traductoin du theme': 'i18n',
	'sheduled tasks': 'schedule',
	'secrity audti': 'hornet',
};
for (const [request, expected] of Object.entries(typos)) {
	test(`typo: ${request}`, () => assert.equal(find(request)[0]?.entry.name, expected));
}

test('"plus vite" is about speed, "Vite" is the build tool', () => {
	for (const request of ['je veux que mon site aille plus vite', 'mon site ne charge pas vite', 'le site doit aller vite']) {
		const found = find(request).map((m) => m.entry.name);
		assert.equal(found[0], 'object-cache', request);
		assert.ok(!found.includes('assets'), request);
	}
	assert.equal(find('compiler mon thème avec Vite')[0].entry.name, 'assets');
});

test('the framework, already in every project, comes after the package that is asked for', () => {
	assert.equal(find('woocommerce templates with blade')[0].entry.name, 'woocommerce');
	assert.equal(find('boutique woocommerce avec des templates blade')[0].entry.name, 'woocommerce');
	assert.equal(find('Laravel routing and Blade in WordPress')[0].entry.name, 'framework');
	assert.equal(find('blade')[0].entry.name, 'framework');
});

test('"I don\'t need" refuses, "I don\'t want my site to be" is a worry', () => {
	assert.ok(!find("security scanner, I don't need login protection").some((m) => m.entry.name === 'portcullis'));
	assert.equal(find("I don't want my site to be hacked")[0]?.entry.name, 'hornet');
	assert.equal(find('je ne veux pas que mon site soit piraté')[0]?.entry.name, 'hornet');
});

test('refusing a subject rules out the package made for it', () => {
	const refused = {
		'pas un audit de sécurité, juste cacher la page de connexion': ['hornet', 'portcullis'],
		'not AI search ranking, I want Claude to edit my posts': ['ai-visibility', 'mcp-connector'],
		'background requests without building a REST API, with ajax': ['wp-rest', 'ajax'],
	};
	for (const [request, [rejected, expected]] of Object.entries(refused)) {
		const found = find(request).map((m) => m.entry.name);
		assert.equal(found[0], expected, request);
		assert.ok(!found.includes(rejected), request);
	}
	assert.equal(find('my site is not secure')[0]?.entry.name, 'hornet');
});

test('a doubled last letter is a typo, even on a short word', () => assert.equal(find('ajaxx requests')[0]?.entry.name, 'ajax'));

test('an AI that writes code is not an AI that writes content', () => {
	for (const request of [
		'my AI assistant keeps inventing functions',
		'Claude does not follow our code conventions',
		'mon assistant IA écrit du mauvais code',
	]) {
		assert.equal(find(request)[0]?.entry.name, 'nectar', request);
	}
	for (const request of [
		'an AI assistant that publishes my articles',
		'AI assistant in the block editor to write my posts',
		"I'm a developer, I want Claude to publish my articles",
	]) {
		assert.equal(find(request)[0]?.entry.name, 'mcp-connector', request);
	}
});

test('every concept a package weighs exists, and every concept is used', () => {
	const used = new Set(packages.flatMap((p) => Object.keys(p.concepts)));
	assert.deepEqual([...used].filter((id) => !concepts[id]), []);
	assert.deepEqual(Object.keys(concepts).filter((id) => !used.has(id)), []);
});

test('every package has a known category', () => {
	assert.deepEqual(packages.filter((p) => !categories[p.category]).map((p) => p.name), []);
});

test('searching the site is MeiliScout, being found on Google is not', () => {
	for (const request of [
		'a better search engine for my site',
		'autocomplete on the search field',
		'filtres à facettes sur mes articles',
		'améliorer la recherche interne du site',
		'store locator: show the nearest shops first',
		'trouver les agences autour de moi sur une carte',
	]) {
		assert.equal(find(request)[0]?.entry.name, 'meiliscout', request);
	}
	for (const request of ['seo', 'not AI search ranking, I want Claude to edit my posts']) {
		assert.ok(!find(request).some((m) => m.entry.name === 'meiliscout'), request);
	}
});

test('the administration side of Comb: a cluttered admin is Comb', () => {
	for (const request of [
		'my admin dashboard is cluttered',
		'too many notices in the admin',
		'the sidebar menu is too long',
		'change the admin color scheme',
		'colour scheme for wp-admin',
		'screen options hidden by default',
		'simplify the admin for my clients',
		'tidy up the WordPress admin',
		'le tableau de bord WordPress est encombré',
		'trop de notifications dans l\'administration',
		'menu latéral trop long',
	]) {
		assert.equal(find(request)[0]?.entry.name, 'comb', request);
	}
});

test('administration words do not take a request away from the package it is about', () => {
	const expected = {
		'hide wp-admin': 'portcullis',
		'security dashboard': 'hornet',
		'get notifications when my site is hacked': 'hornet',
		'restrict editors in the admin': 'roles',
		'admin columns on my post type': 'entity',
		'debug bar in admin': 'debugbar',
		'woocommerce admin': 'woocommerce',
		'settings page for my theme': 'metabox',
	};
	for (const [request, name] of Object.entries(expected)) {
		assert.equal(find(request)[0]?.entry.name, name, request);
	}
});
