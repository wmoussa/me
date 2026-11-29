# Personal writing site (wmoussa.me): design

## Intent and why
A personal site for Wissam's essays, some technical posts, and shorter pieces. Readers are anyone curious about Wissam's activities, ideas and personality, who want to follow their thinking. The site should get out of the way: text first, readable on a phone, and very fast to load. Reference: https://amasad.me/ (name, a row of links, a plain list of titles, single-column articles). The look need not match it.

## Goals
- Near-instant load: plain static HTML, one small stylesheet inlined or tiny, no JavaScript, no web font downloads, no third-party requests.
- Comfortable reading on mobile (single column, readable measure, good line height, tap-friendly links).
- Adding a piece = adding one Markdown file.
- RSS feed.

## Non-goals and anti-goals
- No comments, search, tags, newsletter signup, or analytics (can be added later).
- No client-side JavaScript or framework.
- It must not become a heavier, more "designed" site that competes with the writing.

## Decisions made together
- **Build tool:** Eleventy (user approved).
- **Home page:** one plain list, option A. Each piece is a title and a date, newest first. Header has the name, then a short row of links (About, RSS, GitHub). No separate sections for essays vs notes.

## My calls (not yet confirmed, easy to change)
- **No separate "note" type.** Every piece has a title, so short notes and long essays share one list. A short piece is simply short.
- **Typography:** system serif font stack for body text (no font downloads), system sans for small metadata like dates and links. Column about 65 characters wide, generous line height.
- **Theme:** light and dark that follow the device setting through CSS only.
- **Code:** syntax highlighting at build time, so readers download no highlighter.
- **Pages:** home (list), article, About, RSS at `/rss.xml`, 404. Clean URLs such as `/why-i-stopped-planning/`.
- **Content format:** `src/posts/*.md` with front matter `title`, `date`, optional `description` and `draft: true` (drafts are excluded from the build output).
- **Hosting:** undecided. Output is a static `_site/` folder that works on Cloudflare Pages, Netlify or GitHub Pages.
- **Placeholder content:** a few sample posts and an About page that Wissam replaces. I will not invent a biography; About gets clearly marked placeholder text.

## Approaches considered
1. **Eleventy (chosen):** established, little code to own, handles dates, feeds and code highlighting. Cost: one tool and a few dependencies.
2. Hand-rolled Node build script: leanest, but a custom tool to maintain forever.
3. Hand-written HTML, no build: simplest, but home list and RSS need manual edits with each post.

## Left to the builder
Exact CSS values, template structure, Eleventy config details, the RSS plugin choice, favicon, Open Graph tags, and how the About links are marked up.
