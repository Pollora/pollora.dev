---
title: "Pollora 13.45.3: one dependency less, and fixes from three packages"
description: "A maintenance release. The framework no longer depends on coduo/php-humanizer, requires the latest patches of pollora/object-cache, pollora/hook and pollora/wp-rest, and new projects isolate WordPress hooks between feature tests."
metaDescription: "Pollora 13.45.3 drops coduo/php-humanizer and requires the latest patches of object-cache, hook and wp-rest. Check this if you used the library directly."
date: 2026-12-07
category: release
version: 13.45.3
---

Pollora 13.45.3 is a maintenance release. To update an existing project:

```bash
composer update pollora/framework --with-all-dependencies
```

If you are coming from 13.45.1 or earlier, read the [13.45.2 post](/blog/pollora-13-45-2-private-pages-shared-caches/) first: it is a security release with a behaviour change.

## Check this first: `coduo/php-humanizer`

The framework no longer depends on `coduo/php-humanizer`. `humanize_class_name()` was its only user and now does the same work itself, with the same signature and the same results (compared with the library over 20,000 random names).

If your application calls `Coduo\PHPHumanizer\` directly, it was getting the library through the framework. Require it yourself:

```bash
composer require coduo/php-humanizer
```

## Fixes from three packages

The framework now requires these patch releases. If your project holds one of them back at an older patch version, update it.

- **`pollora/object-cache` 0.3.3**: fixes a crash in `wp_cache_delete_multiple` and a raw warning when Redis cannot be reached.
- **`pollora/hook` 2.0.3**: counts the parameters of invokable objects and `Class::method` strings correctly, and refuses early an async handler that is not public.
- **`pollora/wp-rest` 2.0.4**: fixes the reflection cache used by discovery.

## For new projects

The skeleton v13.45.3 locks `pollora/framework` 13.45.3 and uses `Pollora\Testing\IsolatesWordPressHooks` in `tests/TestCase.php`, so the WordPress hooks of one feature test no longer reach the next. In an existing project, add the trait to your own base test case. The [testing page](/advanced/testing/#hooks-outlive-the-test-that-registered-them) lists its limits.

The [release notes](https://github.com/Pollora/framework/releases/tag/v13.45.3) have the complete list, including the development tooling updates.
