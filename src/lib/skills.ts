import { site } from './docs';
import source from '../data/skills.json';

/** Nectar's agent skills, as copied by scripts/sync-skills.mjs: served raw, never rendered. */
const files = import.meta.glob<string>('../content/skills/*/SKILL.md', { query: '?raw', import: 'default', eager: true });

export const skills = Object.values(files)
	.map((text) => {
		const name = text.match(/^name: (.+)$/m)![1];
		const description = text.match(/^description: (.+)$/m)![1];
		return { name, description, text, url: `${site}/ai/skills/${name}/SKILL.md` };
	})
	.sort((a, b) => a.name.localeCompare(b.name));

/** The entry point: one skill that sends the agent to the others, built from their frontmatter. */
export const router = () => `---
name: pollora
description: Write code for a Pollora project (Laravel and WordPress). Use before adding hooks, post types, taxonomies, routes, blocks, themes, roles, meta, scheduled tasks or abilities, to load the matching Pollora skill.
---

# Pollora

Pollora runs WordPress inside a Laravel application. Declare things the Pollora way (PHP 8 attributes, facades, \`php artisan pollora:make:*\` generators) before reaching for the raw WordPress functions.

## Skills

Fetch the one that matches the task, and follow it.

| Skill | When |
| --- | --- |
${skills.map(({ name, description, url }) => `| [${name}](${url}) | ${description.replaceAll('|', '\\|')} |`).join('\n')}

## Documentation

- Index for language models: ${site}/llms.txt
- Docs MCP server (Streamable HTTP, no auth): ${site}/mcp, with search_docs, get_page and list_pages
- Every docs page is also served as Markdown at its path + \`.md\`

## Inside a project

[Nectar](${site}/nectar/overview.md) (\`composer require pollora/nectar --dev\`) ships these skills through Laravel Boost and adds an MCP server that reads the application itself. When it is installed, prefer its copy of the skills: it matches the installed version. Some skills name Nectar MCP tools, which exist only there.

These skills come from Nectar ${source.ref}.
`;

export const markdown = (text: string) => new Response(text, { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
