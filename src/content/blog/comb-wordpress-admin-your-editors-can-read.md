---
title: "Comb 0.4.0: a WordPress admin your editors can read"
description: "Comb now tidies the administration too: notices in one drawer, a shorter menu, lists that read like lists, a useful dashboard and a colour scheme. What each module does, what is on by default, and how to turn on only what you need."
metaDescription: "Comb 0.4.0 tidies the WordPress administration: notices in one drawer, a shorter menu, calmer lists, dashboard widgets and a colour scheme. Only the colour scheme is on by default."
date: 2026-12-31
category: announcement
---

Open the dashboard of a WordPress site that has run for a year. Two notices push the content down the screen, a welcome panel fills the first screen, and a menu of fifteen entries lists every plugin that ever added one. Whoever is told "just publish a post" has to learn which of these things to ignore.

[Comb](https://github.com/Pollora/comb) started as a package that turns off what a site does not use (we wrote about [where it came from](/blog/wordpress-random-url-pollora-comb/)). Version 0.4.0 adds the other half: the administration itself. Six new modules, plus new options for the menu, tidy what editors see. This article goes through them, with the same test site before and after.

All the screenshots come from a Pollora site with WooCommerce and every module turned on, so that you see the whole result. On your site, **only the colour scheme is on by default**. Everything else waits for a line of configuration.

## A dashboard that starts with the work

![The WordPress dashboard of the test site without Comb: two notices above a large welcome panel, and a dark menu of fifteen entries](../../assets/blog/comb-dashboard-before.jpg)

That is the dashboard without Comb. With it:

![The same dashboard with Comb: a dark violet bar and menu with nine entries, a grid of quick actions, the pending updates and the server health, and a bell in the bar](../../assets/blog/comb-dashboard-after.jpg)

Four things changed on this screen, and each one is a module you can turn on alone.

- **`dashboard`** adds four widgets in the look of the cards: quick actions (new post, new page, upload media, each shown only to the users who may do it), pending updates with the version they go from and to, server health for administrators, and content counts.
- **`admin`**, which already existed, hides the welcome panel and the Events and News widget.
- **`notices`** moves the notices out of the page (next section).
- **`scheme`** is the colour scheme.

## Notices in one drawer

Plugins print their notices above every screen, and an editor cannot tell an urgent one from a sales pitch. The `notices` module gathers them behind a bell in the admin bar. The bell counts the ones you have not seen yet.

![The notification drawer open on the right of the dashboard, with a warning about a Pollora update and a success notice about thumbnail regeneration](../../assets/blog/comb-notices-drawer.jpg)

A script printed in the footer of the administration does the gathering, so nothing changes without JavaScript. Errors, the notices of the settings API and the success notices that follow an action stay where they are: an editor who has just saved should see the result of saving. The `threshold` option (1 by default) sets how many notices it takes before they are gathered.

## A shorter menu, with nothing taken away

Without Comb, the menu of the test site has fifteen entries. With the `menu` module on, it has nine, and every screen is still reachable.

- The post types are gathered into one **Content** entry (media stay apart). `content_exclude` keeps some apart, `content_only` names the ones to gather.
- With `shop`, the entries WooCommerce and its extensions add become one **Shop** entry. The `'immersive'` value goes further: inside the shop, the menu shows only the shop, under a link back to the dashboard.
- `groups` gathers any entries you name (we put Users and Plugins under **Admin**), and `hide`, `order` and `rename` do what they say.

The group of the current screen stays open, including on the React screens of WooCommerce. Folded, the menu shows the same entries in a fly-out.

![The folded menu with the pointer on Content: a fly-out lists Pages, Add Page, Posts, Add Post, Categories and Tags](../../assets/blog/comb-menu-folded.jpg)

On screens 961 pixels wide and more, the menu also shows the name of the site above it and a card with the user at the bottom. The `comb_account_actions` filter adds your own entries to its box. Below that width, WordPress keeps its own bar and menu.

## Lists that read like lists

The `lists` and `polish` modules work on the screens editors use most. Here is the Pages list without Comb, then with it.

![The Pages list without Comb: blue links, grey zebra rows, plain-text states after the titles and a notice above the filters](../../assets/blog/comb-pages-before.jpg)

![The Pages list with Comb: one row height, thin lines, the states as small pills, the filters as tabs and a filled Add Page button](../../assets/blog/comb-pages-after.jpg)

The rows have one height and a thin line instead of zebra stripes. The states after a title (Draft, Cart Page) become small pills, the filters above the list become tabs, and the Add Page button is filled with the accent colour of the scheme. `lists` also puts the ID of each post among the row actions and keeps the header row and the Save bar stuck while you scroll. The `screen` module sets default Screen Options (items per page, hidden columns), never over a value a user saved.

Everything here is CSS that takes its colours from the colour scheme each user picked, so it follows the scheme and does not fight it.

## The colour scheme, and the one default that changes

The `scheme` module registers the Pollora colour scheme like a core one: it shows in the profile picker and previews live. It is the only new module **on by default**, because changing the look is its entire point. A user who never picked a scheme gets it; a user who picks WordPress's own default afterwards keeps that choice. To keep the colours WordPress gives you, write `'scheme' => false`.

Before shipping it we audited the contrast of every pair of colours: 4.5:1 for text, 3:1 for focus rings.

## Turn on what you need

Comb reads `config/pollora/comb.php` on Pollora, or the same array in `wp-config.php` on a classic WordPress or Bedrock site. A setup close to the screenshots:

```php
return [
    'admin' => true,
    'menu' => ['shop' => 'group', 'groups' => ['Admin' => ['users.php', 'plugins.php']]],
    'notices' => true,
    'lists' => ['density' => 'compact'],
    'screen' => ['per_page' => 50],
    'dashboard' => true,
    'polish' => true,
];
```

Each module takes `true`, `false` or an array of its options. An unknown key or a value of the wrong type is an error: Comb then changes nothing, and `wp comb status` and Site Health say why. The [documentation](/advanced/comb/) lists every option.

## What Comb leaves alone

It tidies the look and the use of the administration. It does not touch what gives the WordPress version away, the security headers or the login: that belongs to [Hornet](/advanced/security/) and [Portcullis](/advanced/login-security/). And it tidies, it does not hide: `hide` is a comfort, not an access control, and a hidden screen stays reachable by its address.
