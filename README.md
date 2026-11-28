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

## Before publishing

Edit `src/_data/site.js` (name, URL, optional GitHub link) and replace the placeholder About page and sample posts.

## Deploy

Any static host works (Cloudflare Pages, Netlify, GitHub Pages): build command `npm run build`, publish directory `_site`.
