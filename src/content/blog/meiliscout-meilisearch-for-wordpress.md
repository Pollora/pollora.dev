---
title: "MeiliScout: instant, relevant search for WordPress, powered by Meilisearch"
description: "An open source plugin that connects WordPress to Meilisearch: your content indexed as it changes, filterable listings, suggestions as visitors type and search weights, with MySQL answering whenever Meilisearch cannot answer exactly."
metaDescription: "MeiliScout connects WordPress to Meilisearch: instant, relevant search, faceted listings, suggestions and search weights. Open source, MIT, no theme change."
date: 2026-12-15
category: announcement
---

WordPress search has always been a `LIKE` query. It works, until the catalogue grows, until visitors expect results as they type, or until someone asks why the page they wanted is on page three. [Meilisearch](https://www.meilisearch.com/) is an open source search engine built for exactly that: relevance, ranking rules, typo tolerance and speed are its strengths. What was missing was the bridge to WordPress.

That bridge is **MeiliScout**, an open source plugin from the Pollora family. It has its own site now, at [meiliscout.pollora.dev](https://meiliscout.pollora.dev).

## Instant, relevant search, without touching your theme

MeiliScout indexes your posts, pages, custom post types, taxonomies and custom fields in Meilisearch, and keeps the index up to date as your content changes. From there, Meilisearch does what it does best. MeiliScout makes sure WordPress can use it:

- **Your theme keeps working.** `WP_Query` and `get_terms()` can be answered by Meilisearch, and your templates still receive ordinary `WP_Post` objects.
- **Meilisearch where it's exact, MySQL where it isn't.** A query is translated exactly, or MySQL answers it and the reason is recorded. MeiliScout never answers a query with a clause left out. You see what happened in the admin, in a response header or in Query Monitor.
- **Text search is ranked by relevance**, which is why you install Meilisearch in the first place. Its results are deliberately not ordered as a MySQL `LIKE` would order them.

Ask for Meilisearch query by query, or let the settings cover a whole kind of query: the site search, archives, REST API searches, term queries. All are off on a new install, so you turn them on one at a time.

```php
$query = new WP_Query([
    'post_type'       => 'product',
    'tax_query'       => [['taxonomy' => 'product_cat', 'field' => 'slug', 'terms' => 'shoes']],
    'meta_query'      => [['key' => 'price', 'value' => 100, 'compare' => '<=', 'type' => 'NUMERIC']],
    'use_meilisearch' => true,
]);

$query->meiliscout; // served or not, why, and the search sent
```

## You decide what ranks first

For each post type, you weight every field: the title, the excerpt, the content, the terms and your ACF, Meta Box or WooCommerce fields, listed by name. Then you test the ranking live, before saving: the results show which field ranked each one.

![The search weights screen of MeiliScout: weight every field per post type and test the ranking live](../../assets/blog/meiliscout-weights.jpg)

## Filterable listings, ready for search engines

Facets with live counts, sorting, search and pagination, with one canonical URL per view and SEO rules you control. Build a listing in the block editor, or in PHP, Blade or Twig. The filters are a form and the pages are links, so it works without JavaScript.

![A filterable listing: facets with counts, sort, cards and pagination](../../assets/blog/meiliscout-listing.jpg)

## Suggestions while visitors type

A search field that suggests posts, products and terms as visitors type, asked straight to Meilisearch, so no PHP runs per keystroke. It is a block, a setting on the core Search block, or `meiliscout_suggest()` in a template. On a phone, it opens as a full-screen sheet.

![Suggestions of projects, articles and topics under a WordPress search field](../../assets/blog/meiliscout-suggestions.jpg)

## Also in the box

- A **guided setup** that opens on a new install, from the connection to the first index.
- **Hybrid and semantic search** with Meilisearch embedders, and a keyword fallback if the embedder fails.
- **Polylang and WPML** support, for queries and listings alike.
- **Zero-downtime reindexing**: a full indexation builds new indexes beside the old ones and switches when done.
- **WP-CLI** commands (`wp meiliscout index`, `status`, `check-queries`...) and export and import of the configuration.

## Why Meilisearch, and not Elasticsearch or Algolia

WordPress already has bridges to Elasticsearch and Algolia. We chose Meilisearch for what it is like to work with, day after day.

- **Elasticsearch** is a search and analytics engine built for scale. It can power a site search, but tuning it for visitors takes cluster know-how and a query language of its own.
- **Algolia** set the standard for instant search, with an API that is easy to pick up. It is proprietary and hosted only, and billed on usage.
- **Meilisearch** was inspired by Algolia: the same kind of simple API, relevance and typo tolerance that work out of the box, and results as fast as visitors type. It is open source, so you host it yourself or use Meilisearch Cloud.

Speed and relevance are Meilisearch's job, and its team documents how it [compares to the alternatives](https://www.meilisearch.com/docs/learn/resources/comparison_to_alternatives). MeiliScout's job is to let WordPress use it without giving anything up.

## Does it need Pollora?

No. MeiliScout is a WordPress plugin. It installs from a zip or with Composer, and also fits Pollora and Bedrock projects. It needs PHP 8.3 or later, WordPress 6.6 or later (6.9 for the filterable listings) and a Meilisearch 1.x instance with an admin key, hosted by you or on Meilisearch Cloud.

```sh
composer require pollora/meiliscout
```

## Open source, built in the open

MeiliScout is released under the MIT licence. Read the [documentation](https://meiliscout.pollora.dev/docs/), download the zip or open an issue or a pull request on [GitHub](https://github.com/Pollora/MeiliScout). If your WordPress search could do better, tell us what you would like it to find first.

## Need a hand with search?

MeiliScout is built and maintained by [AmphiBee](https://amphibee.fr), the WordPress and Laravel agency behind Pollora. If you want Meilisearch running on a site in production, from hosting and indexing to search weights and filterable listings, [talk to AmphiBee](https://amphibee.fr/contact).
