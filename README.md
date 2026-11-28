# wmoussa.me

A small, fast, text-first writing site built with [Eleventy](https://www.11ty.dev/). No client JavaScript.

## Run

```
npm install
npm start        # local server with live reload
npm test         # build checks
npm run build    # writes the site to _site/
```

## Add a piece

Create `src/posts/my-title.md`. The file name becomes the URL (`/my-title/`).

```
---
title: My title
date: 2026-11-28
description: One sentence used for link previews and the RSS feed (optional).
---
Your text in Markdown.
```

Add `draft: true` to the front matter to keep a piece out of the site until it is ready.

## Deploy

Any static host works (Cloudflare Pages, Netlify, GitHub Pages). Build command `npm run build`, publish directory `_site`.

Before publishing, update `src/_data/site.js` (name, URL, GitHub link) and replace the placeholder About page and sample posts.
