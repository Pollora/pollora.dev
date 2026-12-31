---
title: "Comb: turn off what your WordPress site does not use"
description: "A small package that trims what WordPress switches on by default. What it removes, what it changes, and why we chose each default."
metaDescription: "Comb turns off unused WordPress features: what it removes, what it changes, and why each default is on or off."
date: 2026-12-14
category: announcement
---

> **Update, 31 December 2026: Comb 0.4.0 also tidies the administration.** Six new modules gather the notices plugins print into one place, calm the lists and the dashboard, set useful Screen Options, polish the look and add a colour scheme, and the `menu` module now gives the side menu fewer entries. This article is about the cleanup, where Comb started, and everything it says still holds, with one exception to the rule on the defaults below: the colour scheme is on by default, because changing the look is its whole point. The other new modules wait for you to turn them on. See the [release notes](https://github.com/Pollora/comb/releases/tag/v0.4.0) and the [documentation](/advanced/comb/).

WordPress 7.2 added a `/random/` URL to every site, which sends the visitor to a post picked at random. Nothing to enable: it came with the update. It can charm on a blog with years of archives. On most of the sites we build, nobody asked for it.

Turning it off made us look at everything else WordPress switches on by default, and at the cleanup snippets we had been copying from project to project. [Comb](https://github.com/Pollora/comb) is the result: one package for a classic WordPress, Bedrock or Pollora, with nothing to activate.

## What Comb tidies up

The removals fall into four families.

**What your pages carry around.** WordPress adds to every page things visitors never see: a shortlink that gives the page a second address, a pointer to the REST API, links to a handful of secondary feeds, a header announcing that WordPress handled a redirect, and a script that draws emoji for browsers that cannot, when current ones can. Comb takes them out. Nothing is closed: the REST API still works and your main feed stays.

**URLs you did not ask for, or would like nicer.** `/random/` goes, because it is a public address no cache keeps: every visit, bots included, runs WordPress and queries the database. In the other direction, Comb can turn `/?s=coffee` into `/search/coffee/`.

**Conversations nobody is having.** Link to one of your own posts and WordPress 7.1 and later will happily approve the resulting pingback, so your site ends up commenting under its own articles. Comb stops that. If your site takes no comments or uses no ping service, it can also close those for good, menus and widgets included.

**Content that others can reuse.** Feeds and embeds let other people and other tools pick up what you publish. That is precisely why Comb leaves them alone until you say otherwise.

## One rule for the defaults

**A module is on by default only when nothing we know of breaks without what it removes.** Everything that someone or something may rely on waits for you to turn it on.

| Module | Default | What changes | Keep in mind |
|---|---|---|---|
| `head_links` | On | No shortlink, REST API link, comments or archive feed links, or `X-Redirect-By` header | The API and the main feed link stay |
| `emoji` | On | No emoji detection script or styles on the site | Feeds, emails and the administration keep theirs |
| `self_pings` | On | No pingback from your posts to your own site | Pingbacks to other sites still go out |
| `random_content` | On | `/random/` and `/?random=1` no longer redirect | WordPress 7.2 and later |
| `feeds` | Off | RSS, RDF and Atom feeds answer a 404 | Aggregators and podcast apps read them |
| `embeds` | Off | Other sites can no longer embed your posts | You can still embed YouTube and others |
| `pings` | Off | No pingbacks or trackbacks, sent or received, and no request to the media links of a post on publication | For sites that use no ping service |
| `comments` | Off | Comments closed, their menus and widgets gone | WooCommerce reviews stay |
| `nice_search` | Off | `/?s=terms` redirects to `/search/terms/`, also in Yoast SEO | Caches and analytics see a new URL |

One detail if you only want to get rid of `/random/` by hand: the filter is `wp_enable_random_content_redirect`, but you also have to save Settings › Permalinks once. Without that, the stored rule stays, and in our test `/random/` answered with a copy of the home page. Comb takes care of it.

## Using it

```bash
composer require pollora/comb
wp comb status
```

`wp comb status` lists each module and its state. On a classic WordPress or Bedrock, you change the defaults in `wp-config.php`:

```php
define( 'COMB_CONFIG', [
    'feeds'    => true,
    'comments' => true,
    'emoji'    => false, // keep the emoji script
] );
```

On Pollora, publish `config/pollora/comb.php` with `php artisan vendor:publish --tag=comb-config`.

Security is not Comb's job. Hiding the version, XML-RPC and security headers belong to [Hornet](/advanced/security/); the login screen and application passwords belong to [Portcullis](/advanced/login-security/).

## Know before you install

- Comb is at **0.1**: settings and commands can still change before 1.0. Pin the version.
- It needs PHP 8.3 and WordPress 6.9 or later. The `/random/` module applies from 7.2.

The [documentation](/advanced/comb/) lists every option. If Comb turns off something your site needed, or misses something it should remove, [open an issue](https://github.com/Pollora/comb/issues).
