---
title: "Pollora 13.45.1: checked module downloads"
description: "A downloaded theme, plugin or module is now checked against the checksum its author publishes. One behaviour change: when the list of tags cannot be read, nothing is downloaded any more."
metaDescription: "Pollora 13.45.1: downloaded themes, plugins and modules are checked against a SHA-256, and nothing is downloaded when the tag list cannot be read."
date: 2026-12-03
category: release
version: 13.45.1
---

Pollora 13.45.1 is out. To update an existing project:

```bash
composer update pollora/framework --with-all-dependencies
```

## Check this first: no tag list, no download

When you ask for no version, `pollora:make:theme`, `pollora:make:plugin` and `pollora:make:module` read the tags of the template repository to pick the highest one. If GitHub refuses or fails to answer, they used to install the default branch. **Now nothing is downloaded.**

You can meet this under the rate limit of the unauthenticated GitHub API, which shared networks and CI runners reach quickly. The plugin and module commands then write their bundled template, and `pollora:make:theme` fails. Retry later, or name a version with `--repo-version`.

## Downloads checked against a published checksum

Attach a `module.sha256` asset to the GitHub release of a tag, and Pollora extracts the archive of that tag only if it matches. A release without the asset is installed as before, with a warning. It is not a signature: whoever controls the repository can publish a matching checksum, or remove it. The default theme and plugin templates ([theme-default](https://github.com/Pollora/theme-default/releases), [plugin-default](https://github.com/Pollora/plugin-default/releases)) publish one on their releases. [module-default](https://github.com/Pollora/module-default) has no release, so `pollora:make:module` still warns. See [Modules](/advanced/modules/#verifying-the-download).

## Also fixed

- `pollora:install` ends with a warning, and the command to run, when no theme could be generated.
- What the `#[Ability]`, `#[PostType]`, `#[Taxonomy]`, `#[WpCli]` and `#[Schedule]` discoveries cannot register is now written to the application log. You may start seeing errors that were already happening.

The [release notes](https://github.com/Pollora/framework/releases/tag/v13.45.1) have the details.

## Nectar 1.9.3

[`pollora/nectar`](/nectar/overview/) 1.9.3 corrects what it tells coding agents about AJAX: in a Pollora project, an action that chose no nonce runs unchecked unless `pollora.ajax.nonce_by_default` is `true`.
