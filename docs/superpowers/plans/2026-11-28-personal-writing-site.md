# Personal Writing Site Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A very fast, mobile-friendly, text-first personal writing site built with Eleventy, where adding a piece means adding one Markdown file.

**Architecture:** Eleventy 3 reads Markdown posts from `src/posts/`, renders them through Nunjucks templates into plain static HTML in `_site/`. CSS is a single file inlined into every page. No client JavaScript, no third-party requests. Tests build the site into a temp directory (optionally with extra fixture posts) and assert on the generated files.

**Tech Stack:** Node 22, Eleventy `^3.1`, `@11ty/eleventy-plugin-rss` `^3.1`, `@11ty/eleventy-plugin-syntaxhighlight` `^5.0`, Nunjucks, Node's built-in `node:test`.

**Spec:** `docs/superpowers/specs/2026-11-27-personal-writing-site-design.md`

## Global Constraints

- Static HTML only: no `<script>` tags in any generated page, no external hosts in `href`/`src` of stylesheets, fonts or images (links to external sites in content and nav are fine).
- One small CSS file inlined in `<head>`; system fonts only (serif for body, sans for dates and nav); reading column about 65 characters (`max-width: 65ch`).
- Light and dark theme through `@media (prefers-color-scheme: dark)` only.
- Home page is one plain list, newest first, each row a title link and a short date like `Nov 2026`. No essay/note split. Header: name, then links About, RSS, GitHub.
- Post source: `src/posts/*.md`, front matter `title`, `date`, optional `description`, optional `draft: true` (drafts produce no output and appear nowhere).
- Clean URLs: `/<slug>/` for posts, `/about/`, feed at `/rss.xml`, `404.html` at the site root.
- Code highlighting happens at build time (syntaxhighlight plugin), shipping no JS.
- Placeholder content only for About and sample posts; do not invent a biography. Mark placeholders clearly.
- No em dashes or en dashes used as punctuation in any text written (docs, copy, comments).
- Site constants live in `src/_data/site.js`: `name: "Wissam Moussa"`, `url: "https://wmoussa.me"`, `description: "Essays and notes by Wissam Moussa."`, `github: "https://github.com/"` (placeholder, owner fills in the real profile URL).

## Review Focus

- A post with no `description`: article meta tags and RSS item still valid (fall back to `site.description`). Pinned in Task 3 and Task 4.
- A draft post: absent from home, RSS and `_site`. Pinned in Task 2.
- Titles containing `&`, `<`, `"`: escaped correctly in the home list, article `<title>` and RSS. Pinned in Tasks 2, 3 and 4.
- Two posts with the same date: build succeeds, order is deterministic. Pinned in Task 2.
- Wide code blocks or a very long unbroken word must not cause horizontal page scroll on a phone (`pre` scrolls on its own, text wraps). Pinned in Task 3 by CSS assertions.
- No posts at all: home page still builds and renders its header. Pinned in Task 2.

---

### Task 1: Scaffold, config and test harness

**Files:**
- Create: `package.json`, `.gitignore`, `eleventy.config.js`, `test/helpers.js`, `test/build.test.js`, `src/_data/site.js`, `src/index.njk` (minimal placeholder)
- Run: `git init`

**Interfaces:**
- Produces: `npm run build` (Eleventy, output `_site/`), `npm test` (`node --test`), `npm start` (`eleventy --serve`).
- Produces: `test/helpers.js` exports `buildSite(extraPosts?: Record<string, string>): Promise<string>`. Copies `src/` into a fresh temp dir, writes each `extraPosts` entry to `<temp>/src/posts/<filename>`, runs the Eleventy CLI with `--input` and `--output` pointing into the temp dir and the repo's `eleventy.config.js`, and resolves with the absolute path of the output directory. Rejects with the CLI's stderr if the build fails. Also exports `readOut(outDir: string, relPath: string): string`.
- Produces: `eleventy.config.js` default-exports a function taking `eleventyConfig`, registers the drafts preprocessor (any file with `data.draft` truthy is skipped), the `displayDate` filter (`Date -> "Nov 2026"`, formatted in UTC, locale `en-US`), and returns `{ dir: { input: "src", output: "_site" }, markdownTemplateEngine: "njk", htmlTemplateEngine: "njk" }`.
- Produces: `src/_data/site.js` exporting `{ name, url, description, github }` with the values in Global Constraints.

- [ ] **Step 1: Initialise.** Run `git init`, create `package.json` (`"type": "module"`, `"private": true`, scripts above, dependencies on the three Eleventy packages at the versions in Tech Stack) and `.gitignore` (`node_modules/`, `_site/`, `.superpowers/`). Run `npm install`.
- [ ] **Step 2: Write the failing test** in `test/build.test.js`: `buildSite()` resolves, and the output dir contains `index.html`.
- [ ] **Step 3: Run it to verify it fails.** Run: `node --test test/build.test.js`. Expected: FAIL (no helper or config yet).
- [ ] **Step 4: Implement** `test/helpers.js`, `eleventy.config.js`, `src/_data/site.js`, and a minimal `src/index.njk` (front matter `permalink: /index.html`, body `<h1>{{ site.name }}</h1>`). Use `child_process.execFile` on `node_modules/.bin/eleventy`; use `fs.mkdtemp` under `os.tmpdir()` and `fs.cpSync` for the copy.
- [ ] **Step 5: Run to verify it passes.** Run: `npm test`. Expected: PASS.
- [ ] **Step 6: Commit.** `git add -A && git commit -m "chore: scaffold eleventy site and build test harness"`

### Task 2: Layout, styles and the home list

**Files:**
- Create: `src/_includes/base.njk`, `src/_includes/main.css`, `src/posts/posts.json`, `src/posts/why-i-stopped-planning.md`, `src/posts/on-reading-slowly.md`, `src/posts/a-small-cache-that-saved-me.md`
- Modify: `src/index.njk`, `eleventy.config.js`
- Test: `test/home.test.js`

**Interfaces:**
- Consumes: `buildSite(extraPosts)`, `readOut(outDir, relPath)`, `site` data, `displayDate` filter.
- Produces: `base.njk`, a layout taking `title` (page title, falls back to `site.name`) and `description` (falls back to `site.description`), rendering `<!doctype html>`, `<html lang="en">`, charset and viewport meta, `<title>`, `<meta name="description">`, `<link rel="alternate" type="application/rss+xml" href="/rss.xml">`, an inline `<style>{% include "main.css" %}</style>`, a header (name linking to `/`, then nav links About `/about/`, RSS `/rss.xml`, GitHub `site.github`), then `<main>{{ content | safe }}</main>`.
- Produces: `posts` collection (tag `posts` set in `src/posts/posts.json` along with `layout: post.njk` for Task 3 and `permalink: "/{{ page.fileSlug }}/"`), sorted newest first with deterministic tie-break by file slug.
- Produces: the home list markup `<ul class="posts"><li><a href="/slug/">Title</a><time datetime="2026-11-20">Nov 2026</time></li>...</ul>`.

- [ ] **Step 1: Write the failing tests** in `test/home.test.js`:
  - `home lists posts newest first`: with fixture posts dated 2026-01-05, 2026-03-01 and 2026-02-01, the three titles appear in the order March, February, January.
  - `home shows short dates`: output contains `Mar 2026` and `datetime="2026-03-01"`.
  - `drafts are excluded everywhere`: fixture with `draft: true` has no `<outDir>/<slug>/index.html` and its title is absent from `index.html`.
  - `same-date posts build and keep a stable order`: two fixture posts with the same date; the build succeeds and the order equals the order from a second build.
  - `titles are escaped`: fixture title `Fish & "Chips" <b>` appears in `index.html` as `Fish &amp; &quot;Chips&quot; &lt;b&gt;` (or the equivalent valid escaping) and never as a raw `<b>`.
  - `empty site still builds`: with every shipped sample post removed (fixture copy with the posts directory emptied), `index.html` still contains the site name. Add an `emptyPosts?: boolean` option to `buildSite` if needed.
  - `page is static and self-contained`: `index.html` contains no `<script`, no `<link rel="stylesheet"`, no `@import`, and no `http` in any `src=` attribute; it contains `<meta name="viewport"`, `<style>`, and `prefers-color-scheme: dark`; its size is under 14000 bytes.
- [ ] **Step 2: Run to verify they fail.** Run: `node --test test/home.test.js`. Expected: FAIL.
- [ ] **Step 3: Implement** `base.njk` and `main.css` (system serif body, system sans for header nav and `time`, `max-width: 65ch` centered column with side padding, line height about 1.6, `.posts` rows as a flex row with the date right-aligned and muted, dark scheme via `prefers-color-scheme`, `pre { overflow-x: auto }` and `overflow-wrap: anywhere` on body text for Task 3's test). Implement `posts.json`, the home list in `src/index.njk` using `collections.posts | reverse`-style ordering or a custom `posts` collection in config that sorts by date descending then slug, and the preprocessor/filter pieces in `eleventy.config.js` if not complete. Write three short placeholder sample posts with a plain sentence or two each, one containing a fenced code block for Task 3.
- [ ] **Step 4: Run to verify they pass.** Run: `npm test`. Expected: PASS.
- [ ] **Step 5: Commit.** `git add -A && git commit -m "feat: base layout, styles and home post list"`

### Task 3: Article page and code highlighting

**Files:**
- Create: `src/_includes/post.njk`, `test/post.test.js`
- Modify: `eleventy.config.js`, `src/_includes/main.css`, `src/_includes/base.njk`

**Interfaces:**
- Consumes: `base.njk` layout (`title`, `description`), the `posts` front matter (`title`, `date`, optional `description`).
- Produces: `post.njk` layout that extends `base.njk`, renders `<article><h1>{{ title }}</h1><time datetime="...">...</time>{{ content | safe }}</article>` and an `<a href="/">All writing</a>` link at the end. Open Graph tags in `base.njk` head: `og:title`, `og:description`, `og:type` (`article` for posts, `website` otherwise), `og:url` (absolute, built from `site.url` and `page.url`).
- Produces: `eleventy.config.js` registers `@11ty/eleventy-plugin-syntaxhighlight`.

- [ ] **Step 1: Write the failing tests** in `test/post.test.js`:
  - `post renders at a clean URL`: fixture `hello-there.md` produces `hello-there/index.html` with an `<h1>` equal to its title and a `<time datetime="...">`.
  - `title and og tags are escaped`: fixture title `Fish & "Chips" <b>` is escaped in `<title>` and `og:title`.
  - `missing description falls back to the site description`: fixture without `description` has `<meta name="description" content="Essays and notes by Wissam Moussa.">`; with a description it uses that.
  - `og:url is absolute`: contains `https://wmoussa.me/hello-there/`.
  - `code is highlighted at build time`: the sample post with a fenced `js` block renders `<pre class="language-js">` with token `<span class="token ...">` markup, and the page still has no `<script`.
  - `wide content cannot widen the page`: the inlined CSS contains `overflow-x: auto` for `pre` and `overflow-wrap: anywhere`.
- [ ] **Step 2: Run to verify they fail.** Run: `node --test test/post.test.js`. Expected: FAIL.
- [ ] **Step 3: Implement** `post.njk`, the OG tags, the plugin registration, and highlight token colors in `main.css` for both light and dark schemes (small hand-written rules for `.token.comment`, `.keyword`, `.string`, `.number`, `.function`; do not link a Prism theme file).
- [ ] **Step 4: Run to verify they pass.** Run: `npm test`. Expected: PASS.
- [ ] **Step 5: Commit.** `git add -A && git commit -m "feat: article pages with build-time code highlighting"`

### Task 4: About, 404, RSS and README

**Files:**
- Create: `src/about.md`, `src/404.md`, `src/rss.njk`, `README.md`, `test/pages.test.js`
- Modify: `eleventy.config.js`

**Interfaces:**
- Consumes: `base.njk`, `collections.posts`, `site`, `@11ty/eleventy-plugin-rss` (register it in config; use its `absoluteUrl`, `dateToRfc3339` and `getNewestCollectionItemDate` filters).
- Produces: `/about/index.html` (layout `base.njk`, clearly marked placeholder text), `/404.html` (permalink `/404.html`, short message and a link home), and `/rss.xml` as an Atom feed of the posts (newest first, drafts excluded) with absolute URLs.

- [ ] **Step 1: Write the failing tests** in `test/pages.test.js`:
  - `about page exists` and contains the placeholder marker text and the site header.
  - `404 page exists at the site root` and links to `/`.
  - `rss lists posts newest first with absolute links`: entries link to `https://wmoussa.me/<slug>/`, order matches the home list.
  - `rss excludes drafts`.
  - `rss escapes titles`: fixture title `Fish & "Chips" <b>` appears escaped in the feed XML.
  - `rss item without a description is still valid`: the entry has a non-empty `<summary>` or `<content>` falling back to the site description.
  - `rss is well formed`: parse the feed with a minimal check that every `<entry>` has `<title>`, `<link>`, `<id>` and `<updated>`.
- [ ] **Step 2: Run to verify they fail.** Run: `node --test test/pages.test.js`. Expected: FAIL.
- [ ] **Step 3: Implement** the three templates and register the RSS plugin. Write `README.md` (under 30 lines): how to run (`npm install`, `npm start`), how to add a post (front matter example), how to mark a draft, how to build (`npm run build`) and that `_site/` can be deployed to Cloudflare Pages, Netlify or GitHub Pages with build command `npm run build` and publish directory `_site`.
- [ ] **Step 4: Run the full suite and a real build.** Run: `npm test && npm run build`. Expected: all tests PASS and `_site/` contains `index.html`, `about/index.html`, `404.html`, `rss.xml` and one folder per sample post.
- [ ] **Step 5: Commit.** `git add -A && git commit -m "feat: about, 404, rss feed and readme"`
