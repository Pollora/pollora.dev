---
title: "From /random/ to Comb: turning off what your WordPress site does not use"
description: "WordPress 7.2 gives every site a /random/ URL, switched on by default. Turning it off properly takes one filter and one extra step, and it led us to write Comb."
metaDescription: "What the WordPress 7.2 /random/ URL does, how to turn it off without leaving stale rewrite rules, and the Comb package it led to."
date: 2026-12-14
category: announcement
draft: true
---

Since WordPress 7.2, released on December 8, your site answers at `/random/` by sending the visitor to **a post picked at random**. You did not have to enable anything. For most of the sites we build, a company site or a shop, nobody asked for that URL.

Switching it off looked like a one-line job. It is nearly that, and it made us look at everything else WordPress turns on without being asked. The result is [Comb](https://github.com/Pollora/comb), a small package that works on a classic WordPress, on Bedrock and on Pollora.

## What /random/ does

The [developer note](https://make.wordpress.org/core/2026/11/05/your-content-is-going-to-get-more-random/) presents it as a way to discover content. A request to `/random/` answers with a **302 redirect** to a published post, with no-cache headers and `X-Robots-Tag: noindex, follow`.

It goes further than one URL:

- **Archives** get their own: `/random/category/news/`, `/random/author/jane/`.
- **Custom post types** join in when they are publicly queryable and have an archive, unless they register with `'randomable' => false`. On a WooCommerce site, that includes `/random/shop/`.
- **The base is translated** and can be renamed under Settings › Permalinks. On a French site it is `/aléatoire/`.
- **A published page** at `/random/` takes precedence.

The default was debated in the comments of the developer note, performance included. The released code answers that last point with care: instead of sorting the whole posts table, it looks up 50 random IDs by primary key and picks an eligible post among them, falling back to a random sort, cached for ten minutes, only when eligible posts are rare.

So this is not a disaster. It remains a public URL that no cache keeps: **each visit reaches PHP** and runs WordPress to produce a redirect. If nobody on your site needs it, there is no reason to serve it.

## Turning it off, and the step that is easy to miss

WordPress provides a filter. Put it in a must-use plugin, so that it does not depend on the theme:

```php
add_filter( 'wp_enable_random_content_redirect', '__return_false' );
```

Then **save Settings › Permalinks once**, or run `wp rewrite flush`. The rewrite rules are stored in the database. With the filter alone, the old rule is still there, and in our test `/random/` answered **200 with a copy of the home page**. After the flush, it answers 404.

A server rule that blocks `/random/` is not enough either: the base changes with the language of the site, and `/?random=1` works without it.

## From one filter to a package

Once a filter lives in a must-use plugin, the next one follows. WordPress has a long list of features that are on by default and unused on many sites: the shortlink in the page head, the emoji script, the pingbacks a site sends to itself. Each project tends to collect its own snippets, copied from the previous one, and few of them remember to flush the rules.

Comb gathers them into modules, with one rule for the defaults: **a module is on only when nothing we know of breaks without what it removes**.

On by default:

| Module | What goes |
|---|---|
| `random_content` | The `/random/` redirect. The rewrite rules are flushed once, for you. |
| `head_links` | The shortlink, the REST API discovery link, the extra feed links and `X-Redirect-By`. The API and the main feed link stay. |
| `emoji` | The emoji detection script and styles. |
| `self_pings` | Pingbacks from a post to another post of the same site. |

Off until you ask, because something may rely on them:

| Module | What goes |
|---|---|
| `feeds` | RSS, RDF and Atom feeds. |
| `embeds` | Other sites can no longer embed yours. You can still embed YouTube and others. |
| `pings` | Pingbacks and trackbacks, sent and received. |
| `comments` | Comments and their menus. WooCommerce reviews stay. |
| `nice_search` | `/?s=terms` moves to `/search/terms/`. |

A module only adds and removes WordPress hooks: no output buffer, no rewriting of your HTML and no database query on each request.

## Using it

```bash
composer require pollora/comb
wp comb status
```

There is nothing to activate. On a classic WordPress or Bedrock, you change the defaults in `wp-config.php`:

```php
define( 'COMB_CONFIG', [
    'feeds'    => true,
    'comments' => true,
] );
```

On Pollora, publish `config/pollora/comb.php` with `php artisan vendor:publish --tag=comb-config`. Want `/random/` back? Set `'random_content' => false`, and the rules are flushed again.

Security settings are not Comb's job. Hiding the version, XML-RPC and security headers belong to [Hornet](/advanced/security/); the login screen and application passwords belong to [Portcullis](/advanced/login-security/).

## Know before you install

- Comb is at **0.1**: settings and commands can still change before 1.0. Pin the version.
- It needs PHP 8.3 and WordPress 6.9 or later.
- Read the table of modules before turning on an optional one: a podcast app needs your feeds.

The [documentation](https://github.com/Pollora/documentation/blob/main/comb.md) lists every option. If Comb turns off something your site needed, or misses something it should remove, [open an issue](https://github.com/Pollora/comb/issues).
