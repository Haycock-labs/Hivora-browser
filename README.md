# Hivora-browser

A new mobile browser for Android and iOS. "Nova" is a temporary codename.

**Status: interface preview only.** It runs as a web page, so it can't show other websites inside itself. Anything you open goes to the phone's own browser. Real tabs need the installed app, which is not built yet.

## What works
Search and address bar, the Hivora homepage and changing it, shortcuts, bookmarks, history, search engine choice, light and dark themes.

## Not built yet
Tabs, back and forward (all marked "Soon"), private tabs, cookie controls, downloads, tracker blocking, bookmark folders, Android and iOS apps.

## Run and test
There is no build step. Serve the folder with `npx serve` and open it.
Run the tests with `npm ci`, `npx playwright install chromium`, then `npm test`.

## Put it on GitHub Pages
Settings > Pages > Deploy from a branch > `main` and `/ (root)`. On a free GitHub plan the repository must be public.

See [architecture](docs/ARCHITECTURE.md), [roadmap](docs/ROADMAP.md) and [changelog](CHANGELOG.md).
