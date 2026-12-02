---
title: "Pollora 13.45.0: Laravel 13.45, AJAX 2.0 and private responses"
description: "The framework moves to Laravel 13.45, accepts pollora/ajax 2.0 without refusing any request, and lets you keep a personal response out of shared caches. Plus two security advisories and the new Hornet releases."
metaDescription: "Pollora 13.45.0: Laravel 13.45, pollora/ajax 2.0 with the nonce check as a setting, and a filter to keep guest carts out of shared caches."
date: 2026-12-02
category: release
version: 13.45.0
---

Pollora 13.45.0 is out, built on Laravel 13.45. To update an existing project:

```bash
composer update pollora/framework --with-all-dependencies
```

## Check this first: two security advisories

- [`pollora/media`](https://github.com/Pollora/media/security/advisories/GHSA-x72x-c9p5-cjx5) (high), fixed in 0.10.1: private media readable without authorization, and deletions of library files. **Updating changes nothing on the disk by itself**: follow the [repair steps](/advanced/media/).
- [`pollora/ajax`](https://github.com/Pollora/ajax/security/advisories/GHSA-62gx-7rx6-vjjr) (medium), fixed in 2.0.1: an `#[Ajax]` action could be registered without its required capability. The 1.x line gets the registration fix in 1.3.1.

## AJAX 2.0: the nonce check is a setting

`pollora/ajax` 2.0 verifies a nonce for an action that chose nothing. So that an update refuses no request, the framework accepts 2.0 and **keeps your actions running as before**. Existing projects have nothing to do.

To turn the check on, give each action its choice (`nonce:` or `->requireNonce()`, `nonce: false` or `->withoutNonce()`), then:

```php
// config/pollora/ajax.php
return ['nonce_by_default' => true];
```

New projects created from the skeleton 13.45.0 have it on. With `WP_DEBUG`, each action that still chose nothing is reported. See [AJAX](/advanced/ajax/).

## Keep a personal response out of shared caches

On WordPress routes, a visitor who is not logged in receives `Cache-Control: public`, including a guest with a cart. The new `pollora/route/private_response` filter marks such a response, which is then sent `private, no-cache, must-revalidate`. See [Middleware](/routing/middleware/).

**On a WooCommerce shop, update the package too**: [`pollora/woocommerce` 0.3.1](https://github.com/Pollora/woocommerce/releases/tag/v0.3.1) (or [0.2.2](https://github.com/Pollora/woocommerce/releases/tag/v0.2.2) on the 0.2 line) marks carts, sessions, checkout and account pages by itself. It takes effect from this framework release. Purge your page cache or CDN after the update.

## Also in 13.45.0

- An `#[Ajax]` action that fails to register no longer affects the others.
- `pollora/wp-cli` 0.2 is accepted. If your project extends or mocks `WpCliService`, which is now `final`, use `WpCliServiceInterface` instead.

The [release notes](https://github.com/Pollora/framework/releases/tag/v13.45.0) have the details.

## Hornet

[`pollora/hornet`](/advanced/security/), our security package, moved quickly:

- [0.11.0](https://github.com/Pollora/hornet/releases/tag/v0.11.0): on a multisite network, one journal view for all the sites.
- [0.11.1](https://github.com/Pollora/hornet/releases/tag/v0.11.1) and the 0.10.x fixes: the file scan reads more ways of hiding a command or request input in a callback. Upgrade, then run `wp hornet scan`.
- [0.12.0](https://github.com/Pollora/hornet/releases/tag/v0.12.0): a PagerDuty channel and an optional daily or weekly summary.
