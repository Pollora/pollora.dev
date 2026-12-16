#!/usr/bin/env node
// Copies Nectar's agent skills into the site, byte for byte, from a released tag.
//   npm run sync-skills [path-to-nectar] [-- --ref v1.9.3]
// Defaults: ../nectar, and the latest tag of that repository. Nectar is the source: fix a skill there.
import { execFileSync } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2);
const refAt = args.indexOf('--ref');
const given = refAt === -1 ? undefined : args.splice(refAt, 2)[1];
const root = fileURLToPath(new URL('..', import.meta.url));
const nectar = resolve(args[0] ?? resolve(root, '../nectar'));
const git = (...command) => execFileSync('git', ['-C', nectar, ...command], { encoding: 'utf8' });

const ref = given ?? git('tag', '--list', 'v*', '--sort=-v:refname').split('\n').find((tag) => /^v\d+\.\d+\.\d+$/.test(tag));
if (!ref) throw new Error(`No release tag found in ${nectar}`);
const commit = git('rev-parse', '--short', `${ref}^{commit}`).trim();
const source = 'resources/boost/skills';
const names = git('ls-tree', '--name-only', `${ref}:${source}`).split('\n').filter(Boolean);

// Read and check everything before touching the current copy
const skills = names.map((name) => {
	const text = git('show', `${ref}:${source}/${name}/SKILL.md`);
	const frontmatter = text.match(/^---\n([\s\S]*?)\n---\n/)?.[1] ?? '';
	if (frontmatter.match(/^name: (.+)$/m)?.[1] !== name) throw new Error(`${name}: the frontmatter name must be the folder name`);
	if (!/^description: .+$/m.test(frontmatter)) throw new Error(`${name}: no description in the frontmatter`);
	return { name, text };
});
if (!skills.length) throw new Error(`No skill in ${source} at ${ref}`);

const target = resolve(root, 'src/content/skills');
rmSync(target, { recursive: true, force: true });
for (const { name, text } of skills) {
	mkdirSync(resolve(target, name), { recursive: true });
	writeFileSync(resolve(target, name, 'SKILL.md'), text);
}
writeFileSync(resolve(root, 'src/data/skills.json'), `${JSON.stringify({ ref, commit }, null, '\t')}\n`);
console.log(`${skills.length} skills copied from Nectar ${ref} (${commit})`);
