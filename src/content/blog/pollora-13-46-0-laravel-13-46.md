---
title: "Pollora 13.46.0: on Laravel 13.46"
description: "Pollora follows Laravel's version line: 13.46.0 requires Laravel 13.46, with no change of behaviour in what the framework overrides, and the whole browser suite passes on WordPress 7.2."
metaDescription: "Pollora 13.46.0 requires Laravel 13.46. No change of behaviour, browser tests green on WordPress 7.2.0."
date: 2026-12-09
category: release
version: 13.46.0
---

Pollora 13.46.0 follows Laravel 13.46. To update an existing project:

```bash
composer update pollora/framework laravel/framework --with-all-dependencies
```

## Check this first: Laravel 13.46 is now required

The framework requires the `illuminate/*` packages at `^13.46` (it was `^13.45`). A project that holds `laravel/framework` below 13.46 must update it with the framework, as in the command above.

## What changed

- **Nothing the framework overrides changes behaviour.** Laravel 13.46 reverts its 13.45 handling of `withoutMiddleware()` for middleware given with parameters. The session middleware Pollora removes from some routes is given by class name only, so it never relied on that handling.
- **Tested on both ends.** The test suite and static analysis pass on Laravel 13.46.0, and the suite also passes with every dependency held at its lowest allowed version.
- **The browser tests pass on WordPress 7.2.0**, in Chromium, Firefox and WebKit.

The skeleton v13.46.0 locks `pollora/framework` 13.46.0, Laravel 13.46.0 and WordPress 7.2.0. The [release notes](https://github.com/Pollora/framework/releases/tag/v13.46.0) have the complete list.
