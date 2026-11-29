# wmoussa.me

A small, fast, text-first writing site built with [Eleventy](https://www.11ty.dev/). No client JavaScript.

```
npm install
npm start        # local server with live reload (drafts are visible)
npm test         # build checks
npm run build    # writes the site to _site/ (drafts are left out)
```

## Add a piece

Create `src/posts/my-title.md`. The file name becomes the URL (`/my-title/`).

```
---
title: My title
date: 2026-11-28
description: One sentence for link previews and the feed (optional).
draft: true
---
Your text in Markdown.
```

Use a date only (`YYYY-MM-DD`), and remove `draft: true` to publish.

## Moods

Each piece gets a soft brush-stroke wallpaper. Pick its feel with `mood:` in the front matter:
`calm` (long blue-green sweeps), `growth` (rising greens), `warmth` (round apricot and rose), `focus` (short indigo strokes).
Leave it out and the wallpaper is a soft mix. A misspelled mood stops the build and lists the valid words.
To make every wallpaper fainter, lower `--art-strength` (1 is full, 0.6 is softer) at the top of `src/_includes/main.css`.

## Before publishing

Edit `src/_data/site.js` to set the name, URL and an optional GitHub link.

## Deploy

Any static host works (Cloudflare Pages, Netlify, GitHub Pages): build command `npm run build`, publish directory `_site`.
