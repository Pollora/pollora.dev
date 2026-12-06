---
title: "Pollora 13.45.2: pages bound to one visitor stay out of shared caches"
description: "A security release. A page that sets a cookie or runs with a session is no longer sent as publicly cacheable, which changes what a CDN or reverse proxy may store. The module update check keeps its token on its own origin, and tests get the theme and the hook isolation they were missing."
metaDescription: "Pollora 13.45.2: pages bound to one visitor are sent private instead of public, so shared caches stop storing them. Purge your cache after upgrading."
date: 2026-12-06
category: release
version: 13.45.2
---

Pollora 13.45.2 is a security release, with a behaviour change you should read before you update. To update an existing project:

```bash
composer update pollora/framework pollora/media --with-all-dependencies
```

## Check this first: what shared caches may keep

Until now the framework answered `Cache-Control: public` to every visitor who is not logged in to WordPress. It did so without looking at whether the response belonged to that visitor: a response that sets a cookie, or that runs with a Laravel session, was declared publicly cacheable too. A shared cache in front of the site (a reverse proxy, a CDN) that stores HTML on the strength of `public` could then keep such a response and serve it, `Set-Cookie` headers included, to other visitors. A visitor who receives another visitor's session cookie shares that session.

This is [GHSA-hqcq-92xp-qfg5](https://github.com/Pollora/framework/security/advisories/GHSA-hqcq-92xp-qfg5), rated **High**, for `pollora/framework` from 12.0.0 to 13.45.1. Whether a cookie reaches another visitor depends on the cache and its configuration. The advisory lists what we tested (Apache `mod_cache`) and what we only read in documentation (nginx, Varnish, Cloudflare); we did not test those.

From 13.45.2, where the framework would have answered `public`, it answers `private, no-cache, must-revalidate` (`no-store` is kept) when:

- the response sets or queues a cookie, `setcookie()` and `session_start()` included;
- the request has a Laravel session, which is the case of a `Route::wp()` route in `routes/web.php` unless `wordpress.sessions` is `false`;
- a `Cache-Control` already sent forbids shared storage, as WordPress does for a password protected post.

**This changes behaviour.** With `wordpress.sessions` enabled, which is the framework default when your `config/wordpress.php` has no such key, the pages of those routes are no longer stored by shared caches. If your front end needs no session, set `'sessions' => false` in `config/wordpress.php`: those pages can then be kept again (the skeleton has shipped that setting since v13.43.2). A plugin that sets a cookie for every visitor now keeps the pages it does so on out of shared caches.

**After upgrading, purge the shared cache.** If it may have served session cookies, also invalidate the existing sessions by emptying the session store.

Two cases stay yours to handle: the cache directives your own code sets on a response are left as they are, even with a cookie, and a page that changes with a cookie the visitor already holds, without setting one and without a session, cannot be told apart by the framework. Mark such a response with the `pollora/route/private_response` filter. The [middleware page](/routing/middleware/#pages-that-belong-to-one-visitor) has the details, and the advisory gives a temporary filter for 13.45.0 and 13.45.1 if you cannot update yet.

## The module update check keeps its token at home

When `MODULES_GITHUB_TOKEN` is set, the daily check for module updates sends it to `api.github.com` through the WordPress HTTP API, which sends the same headers again to the target of a redirect, even one on another host. We know of no way for a third party to make GitHub redirect those two endpoints elsewhere; the case that matters is an intercepting proxy or gateway that answers with a redirect to a portal or block page. [GHSA-jqgp-w528-vcr9](https://github.com/Pollora/framework/security/advisories/GHSA-jqgp-w528-vcr9) is rated **Low**, for 13.35.3 to 13.45.1.

A request that carries a token now has its redirects followed by the framework itself, up to five and only within the same scheme, host and port, which still covers a renamed repository. Any other redirect counts as no answer. Requests without credentials are unchanged. If your server sits behind an intercepting proxy, consider rotating the token.

## `pollora/media` 0.10.2

The same class of problem, found while looking for it: the export of the image classes to Bunny sent the `AccessKey` header to wherever a redirect led. [GHSA-c4r7-g382-8cq2](https://github.com/Pollora/media/security/advisories/GHSA-c4r7-g382-8cq2) (**Low**, 0.6.0 to 0.10.1) is fixed in 0.10.2: the package follows redirects only within `https://api.bunny.net`, and a write answered by a `302` or a `303` is now reported as a refusal instead of as applied. Only the export command is concerned, run by hand. The advisory recommends a scoped Bunny API key instead of the account key.

Framework 13.37.0 to 13.43.2 do not accept `pollora/media` 0.10.2: update the framework as well, as in the command above.

## For tests

13.45.2 also carries what was waiting for the release:

- **`Pollora\Testing\IsolatesWordPressHooks`** ([#741](https://github.com/Pollora/framework/issues/741)). A test process loads WordPress once and builds one application per test, so the callbacks of a flushed application stayed in `$wp_filter`. Add the trait to your base test case and the hooks of one test no longer reach the next. Nothing changes without it. The [testing page](/advanced/testing/#hooks-outlive-the-test-that-registered-them) lists its limits.
- **The theme and plugins that register with Pollora are there in every test**, not only the first ([#749](https://github.com/Pollora/framework/issues/749)). WordPress includes `functions.php` once per process, so from the second test on `pollora_register()` was never called again. The calls made while WordPress loads are now repeated for each later application, under `APP_ENV=testing` only.
- **`pollora:make:theme`, `make:plugin` and `make:module` can authenticate their GitHub API requests** ([#747](https://github.com/Pollora/framework/issues/747)). Since 13.45.1 nothing is downloaded when the list of tags cannot be read, and the anonymous limit is easily reached from a CI runner. Set `MODULES_GITHUB_TOKEN`: the token goes to `https://api.github.com` only, never to the archive or checksum downloads. If you already set it, an expired token now fails these commands with a `401`. See [Modules](/advanced/modules/#authenticating-the-requests-to-the-github-api).
- **`pollora:make:block`** adds current `@wordpress/*` versions to a project that declares none, and the bundled module template is level with `pollora/module-default` v1.0.0.

The [release notes](https://github.com/Pollora/framework/releases/tag/v13.45.2) have the complete list. The skeleton v13.45.2 locks `pollora/framework` 13.45.2 and `pollora/media` 0.10.2, so a new project starts with both.

## Upgrade

```bash
composer update pollora/framework pollora/media --with-all-dependencies
php artisan pollora:doctor
```

1. If a shared cache stands in front of your site, purge it, and decide whether you need the session on your front end (`'sessions' => false` if not).
2. If sessions may have been served by that cache, empty the session store.
3. If you use a Bunny API key, prefer a scoped key, and rotate the one you have if the server sits behind an intercepting proxy.
