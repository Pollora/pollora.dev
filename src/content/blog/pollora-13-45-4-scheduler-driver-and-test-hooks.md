---
title: "Pollora 13.45.4: a scheduler driver chosen in code stays chosen"
description: "A maintenance release. It ships pollora/schedule with three fixes around the choice of the driver, and tests now restore the hooks of roles and schedule through the packages themselves, with one change in behaviour."
metaDescription: "Pollora 13.45.4: three scheduler driver fixes, and a change in how IsolatesWordPressHooks treats Schedule::call() handlers between tests."
date: 2026-12-08
category: release
version: 13.45.4
---

Pollora 13.45.4 is a maintenance release. To update an existing project:

```bash
composer update pollora/framework pollora/schedule pollora/roles --with-all-dependencies
```

The framework now requires `pollora/roles` 0.2.4 and `pollora/schedule` 1.1. If your project holds one of them at an older version, update it.

## Check this first: `Schedule::call()` in tests

This concerns you if your tests use `Pollora\Testing\IsolatesWordPressHooks`, which the skeleton does since v13.45.3.

A handler given to `Schedule::call()` as a string or `[class, method]` is no longer kept for the next test. It now goes with the application that declared it, as a closure handler already did, and the next declaration of its event attaches it again.

A declaration made by code that runs once per process, outside the WordPress load (a file first included during a test, for instance), is not made again: move it to a service provider.

The trait now restores what roles and schedule hook once per process through their own `Role::restoreHooks()` and `Schedule::restoreHooks()`. This also brings back, after a test, the Action Scheduler watchers and a role refresh still waiting for its hook.

## Scheduler driver fixes

`pollora/schedule` 1.1.2 fixes three cases:

- **A driver chosen in code now wins over the configured one.** A call such as `Schedule::driver('action-scheduler')` made while plugins load could be replaced by the configured driver once the application had booted.
- **A driver chosen before `init` keeps its routing.** In some orders of use, what a plugin or WordPress scheduled afterwards went to WP-Cron.
- **`Schedule::reset()` after `Schedule::fake()`** now brings back the routing and the fallbacks along with the driver.

The [scheduling page](/advanced/scheduling/#choosing-the-driver-in-code) says where to make the call.

The skeleton v13.45.4 locks `pollora/framework` 13.45.4, `pollora/roles` 0.2.4 and `pollora/schedule` 1.1.2. The [release notes](https://github.com/Pollora/framework/releases/tag/v13.45.4) have the complete list.
