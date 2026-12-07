#!/usr/bin/env node
// Checks src/data/packages.json against what is published: every package has a stable GitHub release
// and is on Packagist, and "included" says what pollora/framework installs. Needs `gh`; run by hand.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const { packages } = JSON.parse(readFileSync(new URL('../src/data/packages.json', import.meta.url), 'utf8'));
const gh = (...args) => execFileSync('gh', ['api', ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
const published = async (name) => {
	const response = await fetch(`https://repo.packagist.org/p2/pollora/${name}.json`);
	return response.ok ? (await response.json()).packages[`pollora/${name}`]?.[0] : undefined;
};

// What the framework installs: its requirements, and theirs
const installed = new Set(['framework']);
const queue = ['framework'];
while (queue.length) {
	const latest = await published(queue.shift());
	for (const dependency of Object.keys(latest?.require ?? {})) {
		const name = dependency.startsWith('pollora/') && dependency.slice(8);
		if (name && !installed.has(name)) queue.push((installed.add(name), name));
	}
}

const problems = [];
// "standalone" must hold: no requirement on the framework, Laravel itself, or a package that needs Pollora
const tied = new Set(['pollora/framework', 'laravel/framework', ...packages.filter((p) => !p.standalone).map((p) => `pollora/${p.name}`)]);
for (const { name, repo, included, standalone } of packages) {
	const latest = await published(name);
	if (!latest) problems.push(`${name}: no stable version on Packagist`);
	const needs = Object.keys(latest?.require ?? {}).filter((dependency) => tied.has(dependency));
	if (standalone && needs.length) problems.push(`${name}: not standalone, it requires ${needs.join(', ')}`);
	try {
		gh(`repos/Pollora/${repo}/releases/latest`);
	} catch {
		problems.push(`${name}: no GitHub release`);
	}
	if (included !== installed.has(name)) problems.push(`${name}: "included" should be ${installed.has(name)}`);
}
for (const name of installed) {
	if (!packages.some((p) => p.name === name)) problems.push(`${name}: installed by the framework, missing from the catalogue`);
}

console.log(problems.length ? problems.join('\n') : `check-packages: ${packages.length} packages up to date`);
process.exit(problems.length ? 1 : 0);
