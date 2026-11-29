import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { buildSite, readOut } from "./helpers.js";

const post = (title, extra = "") => `---\ntitle: ${JSON.stringify(title)}\ndate: 2026-03-01\n${extra}---\nBody.\n`;
const opts = { emptyPosts: true };
const CALM = "#9ec5d6";
const WARM = ["#f0b58f", "#f2cf8e", "#e9a39a", "#f5d9b0"];

test("home, about and 404 get wallpapers", async () => {
  const out = await buildSite({}, opts);
  for (const f of ["home", "about", "404"]) {
    assert.ok(readOut(out, `art/${f}.svg`).startsWith("<svg"), `art/${f}.svg`);
  }
});

test("a post gets a wallpaper named after its slug in its mood", async () => {
  const out = await buildSite({ "quiet.md": post("Quiet", "mood: calm\n") }, opts);
  const svg = readOut(out, "art/quiet.svg");
  assert.ok(svg.startsWith("<svg"));
  assert.ok(WARM.every((c) => !svg.includes(c)), "calm wallpaper contains warmth colours");
  assert.match(svg, /#(9ec5d6|b7d7cf|c9dde8|a7c4c0)/);
});

test("a post with no mood gets the mixed wallpaper and builds", async () => {
  const out = await buildSite({ "plain.md": post("Plain") }, opts);
  const svg = readOut(out, "art/plain.svg");
  assert.ok(svg.startsWith("<svg"));
  assert.ok(svg.includes(CALM) || /#(b7d7cf|c9dde8|a7c4c0)/.test(svg), "mixed wallpaper has no calm colours");
  assert.ok(WARM.some((c) => svg.includes(c)), "mixed wallpaper has no warm colours");
});

test("wallpapers are identical across builds", async () => {
  const posts = { "quiet.md": post("Quiet", "mood: calm\n") };
  const a = readOut(await buildSite(posts, opts), "art/quiet.svg");
  const b = readOut(await buildSite(posts, opts), "art/quiet.svg");
  assert.equal(a, b);
});

test("drafts get no wallpaper", async () => {
  const out = await buildSite({ "wip.md": post("Wip", "draft: true\nmood: calm\n") }, opts);
  assert.ok(!fs.existsSync(path.join(out, "art", "wip.svg")));
});

test("unknown mood fails the build and lists the valid words", async () => {
  await assert.rejects(
    buildSite({ "typo.md": post("Typo", "mood: calmm\n") }, opts),
    /calm.*growth.*warmth.*focus/s,
  );
});

test("non-ASCII slug still gets a wallpaper file", async () => {
  const out = await buildSite({ "café.md": post("Café") }, opts);
  const files = fs.readdirSync(path.join(out, "art"));
  assert.ok(files.some((f) => f.startsWith("caf") && f.endsWith(".svg")), files.join(", "));
});

test("wallpapers stay small", async () => {
  const out = await buildSite(
    { "a.md": post("A", "mood: focus\n"), "b.md": post("B", "mood: warmth\n"), "c.md": post("C") },
    opts,
  );
  for (const f of fs.readdirSync(path.join(out, "art"))) {
    const size = fs.statSync(path.join(out, "art", f)).size;
    assert.ok(size < 12000, `${f} is ${size} bytes`);
  }
});

test("empty site still builds and has a home wallpaper", async () => {
  const out = await buildSite({}, opts);
  assert.ok(fs.existsSync(path.join(out, "art", "home.svg")));
});

const artRef = (html) => html.match(/--art:url\('([^']+)'\)/)?.[1];

test("home references its wallpaper", async () => {
  const html = readOut(await buildSite({}, opts), "index.html");
  assert.equal(artRef(html), "/art/home.svg");
});

test("a post references its own wallpaper", async () => {
  const html = readOut(await buildSite({ "quiet.md": post("Quiet", "mood: calm\n") }, opts), "quiet/index.html");
  assert.equal(artRef(html), "/art/quiet.svg");
});

test("non-ASCII slug reference matches a real file", async () => {
  const out = await buildSite({ "café.md": post("Café") }, opts);
  const ref = artRef(readOut(out, "café/index.html"));
  assert.ok(ref, "no --art reference on the page");
  assert.ok(fs.existsSync(path.join(out, decodeURIComponent(ref))), `${ref} does not exist`);
});

test("wallpaper is a fixed full-screen background layer", async () => {
  const html = readOut(await buildSite({}, opts), "index.html");
  assert.match(html, /body::before\{[^}]*position:\s*fixed/);
  assert.match(html, /body::before\{[^}]*background:\s*var\(--art\)[^;}]*cover/);
});

test("card is slightly see-through", async () => {
  const html = readOut(await buildSite({}, opts), "index.html");
  assert.match(html, /--card:\s*rgba\(255,\s*255,\s*255,\s*\.9\)/);
});

test("home stays light, small and script-free with a wallpaper", async () => {
  const html = readOut(await buildSite({}, opts), "index.html");
  assert.ok(Buffer.byteLength(html) < 14000, `${Buffer.byteLength(html)} bytes`);
  assert.ok(!html.includes("<script"));
  assert.ok(!html.includes("prefers-color-scheme"));
  assert.ok(!html.includes("<svg"), "wallpaper must not be inlined");
});

test("shipped posts use their chosen moods", async () => {
  const out = await buildSite();
  const principles = readOut(out, "art/principles.svg");
  const team = readOut(out, "art/natural-best.svg");
  assert.ok(principles.includes("#a9cf9a") || /#(c4dc9f|8fc1a4|d6e5a8)/.test(principles), "principles is not growth");
  assert.ok(WARM.every((c) => !principles.includes(c)), "principles has warm colours");
  assert.ok(WARM.some((c) => team.includes(c)), "team note is not warmth");
  assert.ok(!/#(a9cf9a|c4dc9f|8fc1a4|d6e5a8)/.test(team), "team note has growth colours");
});

test("nav links use the full text colour so they stay readable over strokes", async () => {
  const html = readOut(await buildSite({}, opts), "index.html");
  assert.match(html, /nav a\{[^}]*color:\s*var\(--fg\)/);
  assert.ok(!/nav a\{[^}]*color:\s*var\(--muted\)/.test(html), "nav links still use the muted colour");
});

test("one constant controls the wallpaper strength", async () => {
  const html = readOut(await buildSite({}, opts), "index.html");
  assert.match(html, /:root\{[^}]*--art-strength:\s*1[;}]/);
  assert.match(html, /body::before\{[^}]*opacity:\s*var\(--art-strength\)/);
});
