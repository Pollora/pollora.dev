---
title: "Pollora 13.45.5: ready for WordPress 7.2"
description: "A maintenance release for WordPress 7.2 \"Vince\". The patches Pollora applies to WordPress and to its stubs apply to 7.2, the install command loads the HTML API that 7.2 needs, and it no longer stops when there is no terminal."
metaDescription: "Pollora 13.45.5 supports WordPress 7.2: updated core and stubs patches, HTML API loaded by pollora:install, and an install that works without a terminal."
date: 2026-12-09
category: release
version: 13.45.5
---

Pollora 13.45.5 is a maintenance release for WordPress 7.2 "Vince", released on 8 December. To update an existing project:

```bash
composer update pollora/framework --with-all-dependencies
```

## Check this first: updating WordPress to 7.2

Update `pollora/framework` to 13.45.5 **before or with** WordPress 7.2. Earlier releases carry a patch of WordPress core that no longer applies to 7.2, and `composer install` stops with "No available patcher was able to apply patch".

```bash
composer update pollora/framework johnpbloch/wordpress johnpbloch/wordpress-core --with-all-dependencies
```

## What changed

- **The core patch applies to WordPress 7.2.** Pollora renames WordPress's `__()` so that Laravel's helper keeps the name. WordPress 7.2 added two lines above the function, and the patch did not apply anymore. The new patch was checked on WordPress 7.1.0, 7.1.5 and 7.2.0.
- **The same goes for the WordPress stubs** used by static analysis (`php-stubs/wordpress-stubs` 7.2.0). `pollora/colt` 11.1.1 carries the same new patch.
- **`pollora:install` works on WordPress 7.2.** Since 7.2, WordPress cleans options with its HTML API, which the install command did not load; it stopped with `Class "WP_HTML_Tag_Processor" not found`. It now loads the same files as WordPress itself.
- **`pollora:install` no longer asks questions without a terminal.** `composer create-project`, a CI job or a piped run stopped with "Site title is required" when the database was already reachable. Without a terminal, the command now installs as with `--no-interaction`: the options you give are kept, the others take their defaults, and a generated admin password is printed once.

The skeleton v13.45.5 locks `pollora/framework` 13.45.5, WordPress 7.2.0 and Laravel 13.46.0, so a new project starts on WordPress 7.2. The [release notes](https://github.com/Pollora/framework/releases/tag/v13.45.5) have the complete list.
