# Brush-stroke wallpapers: design

## Intent and why
Add soft colour to the site with a painterly brush-stroke "wallpaper" behind the page: one for the home page and one per piece that reflects the piece through a mood the author picks. It should feel almost like a drawing, gentle and not intense, without hurting the site's speed or the readability of the text. Wissam chose the style after seeing generated mockups ("i like it") and chose to pick a mood per piece by hand.

## Goals
- Home page and each post/note get their own wallpaper; the look matches the approved mockup (soft pastel strokes, see `scratchpad/make-mock.mjs` for the throwaway prototype).
- The author sets one word in front matter, `mood: growth`, and the wallpaper's colours and stroke style follow it.
- Pages stay fast: wallpapers are small generated SVG files (about 5 to 10 KB each), not inlined into the HTML, so the text appears first.
- Fully static: no JavaScript, no third-party requests, still light only.

## Non-goals and anti-goals
- No AI image generation, no photos, no raster images.
- Not intense: the art must never fight the text. Readability beats decoration.
- No per-piece hand-drawn artwork, no mood auto-detected from text.

## Decisions made together
- Wallpapers are generated brush strokes (SVG) at build time.
- The author picks the mood per piece.
- Starting moods: `calm`, `growth`, `warmth`, `focus`, plus a mixed palette for the home page.
- The page sits on a slightly see-through white card, so strokes show around and through it.

## My calls (not yet confirmed, easy to change)
- **Files, not inline:** each wallpaper is written to `/art/<slug>.svg` (home: `/art/home.svg`) and used as a CSS background image, so it never blocks the text and the browser can cache it.
- **Fixed behind the page:** the wallpaper stays put while the text scrolls, via a `position: fixed` layer behind everything, covering the screen (`background-size: cover`).
- **Same art every build:** strokes are seeded from the piece's slug, so a piece's wallpaper never changes between builds.
- **No mood set:** use the home-page mixed palette, seeded by the slug. About and 404 do the same.
- **Unknown mood word:** the build fails with a clear message listing the valid moods, so a typo is caught instead of silently ignored.
- **Existing pieces:** Principles gets `growth`, the team note gets `warmth`, as in the mockup.
- **Strength:** the card is white at about 90% opacity and strokes use the mockup's opacities. One constant controls overall strength if it needs to be softer.
- **Light only** stays. Header and nav text keep their current colours, checked for readability over the strokes.
- **Code:** the stroke generator is a plain function `art(mood, seed) -> svg string` in its own file, with unit tests (same input gives identical output, every mood produces valid SVG, unknown mood throws, size stays under 12 KB).
- **Docs:** README gets a short "Moods" section listing the words.

## Approaches considered
1. **Generated SVG files, author-picked mood (chosen):** tiny, fast, unique per piece, fully controlled by one word.
2. Inline the SVG in every page: no extra request, but adds 5 to 10 KB to each page and slows the first paint.
3. Hand-painted or AI-made images: richest look, but 10 to 100 times heavier and a chore for each new piece.

## Left to the builder
The Eleventy mechanism that emits one SVG per piece (paginated template or virtual templates), exact stroke counts and opacity values within the approved look, how the page layer is placed in `base.njk` and `main.css`, and how a mood word maps to its palette and stroke rule set.
