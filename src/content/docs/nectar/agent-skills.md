---
title: Agent Skills
description: "Give any coding agent Pollora's skills without Laravel Boost: a public SKILL.md that routes to one skill per topic, copied from Nectar releases."
sidebar:
  order: 3
---

A skill is a Markdown file that tells a coding agent how to do one kind of work. [Nectar](/nectar/overview/) installs Pollora's skills in a project through Laravel Boost. The same files are published here, for agents and tools that do not use Boost.

## The entry point

Point your agent at [`https://pollora.dev/ai/SKILL.md`](https://pollora.dev/ai/SKILL.md). It lists every skill with when to use it and its address, plus the documentation sources.

```text
Read https://pollora.dev/ai/SKILL.md, then add a "Book" post type to this project.
```

Each skill has its own address, `https://pollora.dev/ai/skills/<name>/SKILL.md`.

## Install it in Claude Code

From the root of your project:

```bash
mkdir -p .claude/skills/pollora
curl -fsSL https://pollora.dev/ai/SKILL.md -o .claude/skills/pollora/SKILL.md
```

The copy does not update itself: download it again after a Pollora upgrade.

## Skills or Nectar?

In a Pollora project, prefer [Nectar](/nectar/overview/): its skills match the version you installed, and its MCP server reads your application. The published files follow the latest Nectar release.
