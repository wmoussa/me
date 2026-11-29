import { test } from "node:test";
import assert from "node:assert/strict";
import { buildSite, readOut } from "./helpers.js";

const fixture = (title, date, extra = "", body = "Body.") => `---\ntitle: ${JSON.stringify(title)}\ndate: ${date}\n${extra}---\n${body}\n`;
const opts = { emptyPosts: true };

test("home page has exactly one h1", async () => {
  const html = readOut(await buildSite({}, opts), "index.html");
  assert.equal((html.match(/<h1[ >]/g) || []).length, 1);
});

test("pages declare an empty favicon so browsers do not request /favicon.ico", async () => {
  assert.match(readOut(await buildSite({}, opts), "index.html"), /<link rel="icon" href="data:,">/);
});

test("feed discovery link declares Atom with a title", async () => {
  assert.match(
    readOut(await buildSite({}, opts), "index.html"),
    /<link rel="alternate" type="application\/atom\+xml" title="Wissam Moussa" href="\/rss\.xml">/,
  );
});

test("GitHub link is hidden until a profile URL is configured", async () => {
  const html = readOut(await buildSite({}, opts), "index.html");
  assert.ok(!html.includes("GitHub"), "placeholder GitHub link is still shown");
});

test("feed entries carry the article text with absolute links", async () => {
  const out = await buildSite({ "a.md": fixture("A", "2026-03-01", "", "See [home](/about/) now.") }, opts);
  const xml = readOut(out, "rss.xml");
  assert.match(xml, /<content type="html">/);
  assert.ok(xml.includes("https://wmoussa.me/about/"), "link in content is not absolute");
});

test("same-date posts are ordered by slug", async () => {
  const out = await buildSite(
    { "zeta.md": fixture("Zeta", "2026-03-01"), "alpha.md": fixture("Alpha", "2026-03-01") },
    opts,
  );
  const html = readOut(out, "index.html");
  assert.ok(html.indexOf("Alpha") < html.indexOf("Zeta"));
});

test("css keeps code readable and tables from breaking mid-word", async () => {
  const html = readOut(await buildSite({}, opts), "index.html");
  assert.match(html, /pre code\{[^}]*font-size:\s*inherit/);
  assert.match(html, /table\{[^}]*overflow-x:\s*auto/);
  assert.match(html, /table\{[^}]*overflow-wrap:\s*normal/);
  assert.match(html, /\.token\.comment\{color:#6f6b64/);
});

test("look: system sans on a light grey page with the content on a white card", async () => {
  const html = readOut(await buildSite({}, opts), "index.html");
  assert.match(html, /body\{[^}]*background:\s*var\(--bg\)/);
  assert.match(html, /--bg:\s*#f4f4f2/);
  assert.match(html, /main\{[^}]*background:\s*var\(--card\)/);
  assert.match(html, /font:[^;}]*(ui-rounded|-apple-system)[^;}]*sans-serif/);
  assert.ok(!/Georgia/.test(html), "old serif font is still referenced");
});
