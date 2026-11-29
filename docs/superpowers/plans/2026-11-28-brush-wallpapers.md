# Brush-Stroke Wallpapers Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Give the home page and every piece a soft generated brush-stroke SVG wallpaper, chosen per piece by a `mood` front matter word.

**Architecture:** A pure function `art(mood, seed)` in `lib/brush.js` returns an SVG string. An Eleventy template writes one `/art/<slug>.svg` file per page that uses the base layout. `base.njk` points a fixed, full-screen background layer at that file through a CSS variable, and the white content card becomes slightly see-through.

**Tech Stack:** Node 22, Eleventy 3 (existing), Nunjucks, `node:test`. No new dependencies.

**Spec:** `docs/superpowers/specs/2026-11-28-brush-wallpapers-design.md`

## Global Constraints

- No client JavaScript, no third-party requests, site stays light only (no `prefers-color-scheme`).
- Wallpapers are separate files at `/art/<slug>.svg` (home: `/art/home.svg`), each under 12000 bytes, used as a CSS background, never inlined into the page HTML.
- Home page HTML stays under 14000 bytes.
- Same slug and mood always give byte-identical SVG (seeded generator, no `Math.random`, no dates).
- Author moods: `calm`, `growth`, `warmth`, `focus`. A page with no `mood` (including home, About and 404) uses the internal `mixed` palette seeded by its slug. An unknown mood fails the build with a message listing the four valid words.
- Fixed layer: `position: fixed`, covers the screen with `background-size: cover`. Content card background is white at about 90% opacity.
- Strokes are soft: no stroke opacity above 0.6.
- No em dashes or en dashes used as punctuation in any text written.

## Stroke recipe (the approved look; the throwaway prototype is `/private/tmp/claude-501/-Users-wmoussa-src-wmoussa-me/8abcc506-a081-4b9c-82d5-d1edac971ca4/scratchpad/make-mock.mjs`)

Canvas `viewBox="0 0 400 800"`, `preserveAspectRatio="xMidYMid slice"`, `fill="none"`, `stroke-linecap="round"`. Seeded PRNG: mulberry32. Each stroke is 7 bristle paths (`M x0 y0 Q mx my x1 y1`) offset across the stroke width with a small jitter, each with its own length (78% to 100%), `stroke-width = width / 7 * 1.7`, opacity 0.28 to 0.58, coordinates rounded to 1 decimal. Per-mood stroke parameters (ranges are random per stroke, angle in radians, `n` is the stroke count):

| mood | palette | n | start x | start y | angle | length | curve | width |
|---|---|---|---|---|---|---|---|---|
| calm | `#9ec5d6 #b7d7cf #c9dde8 #a7c4c0` | 9 | -40 to 160 | 0 to 800 | -0.09 to 0.09 | 260 to 460 | -20 to 20 | 28 to 64 |
| growth | `#a9cf9a #c4dc9f #8fc1a4 #d6e5a8` | 10 | 0 to 400 | 440 to 840 | -1.7 to -1.2 | 180 to 400 | -35 to 35 | 22 to 48 |
| warmth | `#f0b58f #f2cf8e #e9a39a #f5d9b0` | 8 | 0 to 320 | 0 to 800 | -1.5 to 1.6 | 200 to 400 | -80 to 80 | 40 to 80 |
| focus | `#9aa6d6 #b4a9d6 #8fb0d6 #c3c7e6` | 15 | 0 to 400 | 0 to 720 | 1.45 to 1.7 | 90 to 220 | -7 to 7 | 14 to 28 |
| mixed | the three above | 5 calm, 3 warmth, 3 growth strokes | | | | | | |

## Review Focus

- A post with an unknown `mood` (typo): build fails and the message lists `calm`, `growth`, `warmth`, `focus`. Pinned in Task 2.
- A draft post produces no `/art/` file. Pinned in Task 2.
- A post with no `mood`, and a site with no posts: both build and get a mixed wallpaper. Pinned in Task 2.
- A slug with accented or other non-ASCII characters: the referenced art URL matches an existing file and the page is still valid. Pinned in Task 2.
- Text stays readable over the strokes and nothing scrolls sideways on a phone: card is about 90% opaque and checked in a real 390px-wide render. Pinned in Task 3.

---

### Task 1: The stroke generator

**Files:**
- Create: `lib/brush.js`, `test/brush.test.js`

**Interfaces:**
- Produces: `MOODS: string[]` equal to `["calm", "growth", "warmth", "focus"]`.
- Produces: `art(mood: string, seed: number): string`. Accepts the four moods and `"mixed"`; any other value throws an `Error` whose message contains all four valid mood words. Returns a complete `<svg ...>...</svg>` string following the stroke recipe.
- Produces: `seedFromString(text: string): number`, a stable 32-bit unsigned hash (for slugs).

- [ ] **Step 1: Write the failing tests** in `test/brush.test.js`:
  - `same mood and seed give identical svg`; `different seeds give different svg`.
  - `every mood and mixed returns a valid svg`: starts with `<svg`, ends with `</svg>`, contains `viewBox="0 0 400 800"` and `preserveAspectRatio="xMidYMid slice"`, no `<script`, and is under 12000 bytes.
  - `strokes stay soft`: every `opacity="..."` value in every mood is at most 0.6.
  - `moods use their own palettes`: `art("growth", 1)` contains `#a9cf9a`-family colours only from the growth list, and none from the warmth list (check one colour per list).
  - `unknown mood throws and lists the valid words`: `art("nope", 1)` throws with a message matching `/calm.*growth.*warmth.*focus/`.
  - `seedFromString is stable and varies`: same string same number, `"a"` differs from `"b"`.
- [ ] **Step 2: Run to verify they fail.** Run: `node --test test/brush.test.js`. Expected: FAIL (module not found).
- [ ] **Step 3: Implement** `lib/brush.js` as an ES module exporting the three names above, following the recipe table exactly. Keep palettes and ranges in one data object keyed by mood.
- [ ] **Step 4: Run to verify they pass.** Run: `npm test`. Expected: PASS (the `test` script globs `test/*.test.js`).
- [ ] **Step 5: Commit.** `git add -A && git commit -m "feat: brush-stroke svg generator"`

### Task 2: Emit one wallpaper file per page

**Files:**
- Create: `src/art.11ty.js`, `src/_data/eleventyComputed.js`, `test/art.test.js`
- Modify: `eleventy.config.js`

**Interfaces:**
- Consumes: `art`, `seedFromString`, `MOODS` from `lib/brush.js`.
- Produces: collection `artPages` (in `eleventy.config.js`): every non-draft page whose data has a `layout`, excluding the art template itself.
- Produces: computed data `artSlug` (the page's `fileSlug`, with `"index"` mapped to `"home"`) and `artUrl` (`"/art/" + encodeURIComponent(artSlug) + ".svg"`), available to every template.
- Produces: output file `_site/art/<artSlug>.svg` for each page in `artPages`, content `art(data.mood ?? "mixed", seedFromString(artSlug))`. A page whose `mood` is set but unknown fails the build (the error from `art` must reach the build output).

- [ ] **Step 1: Write the failing tests** in `test/art.test.js` (fixtures via `buildSite`, `emptyPosts: true`, post helper like the other test files):
  - `home, about and 404 get wallpapers`: `art/home.svg`, `art/about.svg`, `art/404.svg` exist and start with `<svg`.
  - `a post gets a wallpaper named after its slug`: fixture `quiet.md` with `mood: calm` writes `art/quiet.svg`, and it uses only calm colours (contains `#9ec5d6` family, none of the warmth colours).
  - `a post with no mood gets the mixed wallpaper and builds`.
  - `wallpapers are identical across builds`: two builds of the same fixture give equal `art/quiet.svg`.
  - `drafts get no wallpaper`: draft fixture has no `art/<slug>.svg`.
  - `unknown mood fails the build with the valid words`: `buildSite` rejects and the message matches `/calm.*growth.*warmth.*focus/`.
  - `non-ASCII slug works`: fixture file `café.md`; the page's referenced art path (from the `--art:url(...)` value added in Task 3, so assert in Task 3) decodes to an existing file. In this task assert only that some file `art/caf*.svg` exists.
  - `wallpapers stay small`: every file in `art/` is under 12000 bytes.
  - `empty site still builds and has home wallpaper`.
- [ ] **Step 2: Run to verify they fail.** Run: `node --test test/art.test.js`. Expected: FAIL.
- [ ] **Step 3: Implement** the `artPages` collection, `eleventyComputed.js`, and `src/art.11ty.js` (a class template with `data()` returning `pagination: { data: "collections.artPages", size: 1, alias: "item" }`, `permalink` from `item.data.artSlug`, `eleventyExcludeFromCollections: true`, and `render()` returning the SVG). Use `getAll()` filtered on `item.data.layout`.
- [ ] **Step 4: Run to verify they pass.** Run: `npm test`. Expected: PASS.
- [ ] **Step 5: Commit.** `git add -A && git commit -m "feat: emit a wallpaper svg per page"`

### Task 3: Show the wallpaper behind the page

**Files:**
- Modify: `src/_includes/base.njk`, `src/_includes/main.css`, `test/art.test.js`, `test/polish.test.js` (only if a look assertion needs the new card value)

**Interfaces:**
- Consumes: `artUrl` from Task 2.
- Produces: `<body style="--art:url('{{ artUrl }}')">`; CSS rule `body::before{content:"";position:fixed;inset:0;z-index:-1;background:var(--art) center/cover no-repeat}`; `--card` set to `rgba(255,255,255,.9)` (the existing `main{background:var(--card)}` rule stays so current tests keep passing).

- [ ] **Step 1: Write the failing tests** (add to `test/art.test.js`):
  - `home references its wallpaper`: `index.html` contains `--art:url('/art/home.svg')`.
  - `a post references its own wallpaper`: `quiet/index.html` contains `/art/quiet.svg`.
  - `non-ASCII slug reference matches a real file`: for the `café.md` fixture the decoded path inside `--art:url('...')` exists under the output directory.
  - `wallpaper is a fixed full-screen background layer`: CSS contains `position:fixed`, `background:var(--art)` and `cover`.
  - `card is slightly see-through`: CSS contains `--card:rgba(255,255,255,.9)`.
  - `home stays light and small`: `index.html` is under 14000 bytes, has no `<script`, and has no `prefers-color-scheme`.
- [ ] **Step 2: Run to verify they fail.** Run: `node --test test/art.test.js`. Expected: FAIL.
- [ ] **Step 3: Implement** the three changes above. Do not inline the SVG.
- [ ] **Step 4: Run to verify they pass.** Run: `npm test`. Expected: PASS (all earlier tests included).
- [ ] **Step 5: Look at it.** Build, serve `_site` with `python3 -m http.server`, and screenshot with headless Chrome inside a 390px-wide `<iframe>` (headless Chrome ignores window widths below about 500px). Check the home page and a post: the strokes are visible but soft, header and nav text are readable over them, and nothing scrolls sideways. Fix CSS if not.
- [ ] **Step 6: Commit.** `git add -A && git commit -m "feat: show brush-stroke wallpaper behind the page"`

### Task 4: Give existing pieces a mood and document it

**Files:**
- Modify: `src/posts/principles.md` (`mood: growth`), `src/posts/natural-best.md` (`mood: warmth`), `README.md`
- Test: `test/art.test.js`

**Interfaces:**
- Consumes: the `mood` front matter handled in Task 2.

- [ ] **Step 1: Write the failing test** `shipped posts use their chosen moods` in `test/art.test.js`: building the real site gives `art/principles.svg` containing only growth colours and `art/natural-best.svg` containing only warmth colours.
- [ ] **Step 2: Run to verify it fails.** Run: `node --test test/art.test.js`. Expected: FAIL (both are currently mixed).
- [ ] **Step 3: Implement** the two front matter lines and a README section "Moods" (about 6 lines: the four words with one phrase each, `mood:` example, and that omitting it gives a soft mixed wallpaper).
- [ ] **Step 4: Run the full suite and a real build.** Run: `npm test && rm -rf _site && npm run build`. Expected: all tests PASS, and `_site/art/` holds `home.svg`, `about.svg`, `404.svg`, `principles.svg`, `natural-best.svg`, each under 12 KB.
- [ ] **Step 5: Commit.** `git add -A && git commit -m "content: set moods on existing pieces and document them"`
