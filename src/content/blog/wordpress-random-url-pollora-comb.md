---
title: "Comb: turn off what your WordPress site does not use"
description: "A small package that trims what WordPress switches on by default. What it removes, what it changes, and why we chose each default."
metaDescription: "Comb turns off unused WordPress features: what it removes, what it changes, and why each default is on or off."
date: 2026-12-14
category: announcement
draft: true
---

WordPress 7.2 added a `/random/` URL to every site, which sends the visitor to a post picked at random. Nothing to enable: it came with the update. It can charm on a blog with years of archives. On most of the sites we build, nobody asked for it.

Turning it off made us look at everything else WordPress switches on by default, and at the cleanup snippets we had been copying from project to project. [Comb](https://github.com/Pollora/comb) is the result: one package for a classic WordPress, Bedrock or Pollora, with nothing to activate.

## One rule for the defaults

**A module is on by default only when nothing we know of breaks without what it removes.** Everything that someone or something may rely on waits for you to turn it on.

## On by default

### The /random/ redirect

**What changes:** `/random/` and its variants (`/random/category/news/`, `/?random=1`) stop redirecting.

**Why:** it is a public URL that no cache keeps, so every visit, bots included, runs WordPress and queries the database. If nobody on your site uses it, there is no reason to serve it.

If you would rather do it by hand, the filter is `wp_enable_random_content_redirect`. Then save Settings › Permalinks once: without that, the stored rule stays, and in our test `/random/` answered with a copy of the home page. Comb does the flush for you.

### Extra links in the page head

**What changes:** the shortlink, the link to the REST API, the links to the comments, category, tag, author and search feeds, and the `X-Redirect-By: WordPress` header are gone.

**Why:** visitors never see them, and on most sites nothing reads them. The shortlink gives each page a second address, and the header only announces which software answered. **Nothing is closed:** the REST API still works, the feeds still answer and the main feed link stays.

### The emoji script

**What changes:** WordPress no longer adds its emoji detection script and styles to your pages.

**Why:** they replace emoji with images for browsers that cannot draw them, and current browsers can. Feeds and emails keep their images. The administration keeps its script unless you ask otherwise.

### Pingbacks to yourself

**What changes:** when a post links to another post of your site, no pingback is sent. Pingbacks to other sites still go out.

**Why:** WordPress 7.1 and later approve these on their own, so your site ends up commenting under its own posts.

## Off until you ask

### Feeds

**What changes:** RSS, RDF and Atom feeds answer a 404.

**Why it is off:** aggregators and podcast apps read them. Turn it on when you know nobody does.

### Embeds

**What changes:** other sites can no longer embed your posts. You can still embed YouTube or another site in yours.

**Why it is off:** someone may be embedding your content today.

### Pings

**What changes:** no pingbacks or trackbacks, sent or received. WordPress also stops querying every media link of a post when you publish it.

**Why it is off:** some sites still use ping services. If yours does not, this removes a source of spam and a few outgoing requests.

### Comments

**What changes:** comments are closed and their menus and widgets disappear. WooCommerce reviews stay.

**Why it is off:** whether a site takes comments is an editorial choice, not ours.

### Readable search URLs

**What changes:** `/?s=coffee` moves to `/search/coffee/` with a permanent redirect, and Yoast SEO advertises the new address.

**Why it is off:** the URL is nicer, but your caches and analytics will see a new one.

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

The [documentation](https://github.com/Pollora/documentation/blob/main/comb.md) lists every option. If Comb turns off something your site needed, or misses something it should remove, [open an issue](https://github.com/Pollora/comb/issues).
