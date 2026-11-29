import { test } from "node:test";
import assert from "node:assert/strict";
import { buildSite, readOut } from "./helpers.js";

const fixture = (title, date, extra = "") => `---\ntitle: ${JSON.stringify(title)}\ndate: ${date}\n${extra}---\nBody.\n`;
const opts = { emptyPosts: true };

test("about page is the real About me text with no placeholder left", async () => {
  const out = await buildSite();
  const html = readOut(out, "about/index.html");
  assert.match(html, /<h1>About me<\/h1>/);
  assert.match(html, /I'm Wissam Moussa/);
  assert.ok(!/placeholder/i.test(html), "placeholder text is still on the About page");
  assert.ok(!/[\u2013\u2014]/.test(html), "dash punctuation found");
  assert.match(html, /<header>/);
});

test("404 page exists at the site root and links home", async () => {
  const out = await buildSite();
  assert.match(readOut(out, "404.html"), /<a href="\/">/);
});

test("rss lists posts newest first with absolute links", async () => {
  const out = await buildSite(
    { "old.md": fixture("Old one", "2026-01-01"), "new.md": fixture("New one", "2026-03-01") },
    opts,
  );
  const xml = readOut(out, "rss.xml");
  assert.ok(xml.includes("https://wmoussa.me/new/") && xml.includes("https://wmoussa.me/old/"));
  assert.ok(xml.indexOf("New one") < xml.indexOf("Old one"));
});

test("rss excludes drafts", async () => {
  const out = await buildSite(
    { "ok.md": fixture("Visible", "2026-03-01"), "wip.md": fixture("Hidden draft", "2026-03-02", "draft: true\n") },
    opts,
  );
  const xml = readOut(out, "rss.xml");
  assert.ok(xml.includes("Visible"));
  assert.ok(!xml.includes("Hidden draft"));
});

test("rss escapes titles", async () => {
  const out = await buildSite({ "fish.md": fixture('Fish & "Chips" <b>', "2026-03-01") }, opts);
  const xml = readOut(out, "rss.xml");
  assert.ok(!xml.includes("<b>"), "raw <b> leaked into the feed");
  assert.match(xml, /Fish &amp; (&quot;|&#34;)Chips(&quot;|&#34;) &lt;b&gt;/);
});

test("rss item without a description falls back to the site description", async () => {
  const out = await buildSite({ "plain.md": fixture("Plain", "2026-03-01") }, opts);
  assert.match(readOut(out, "rss.xml"), /<summary[^>]*>Essays and notes by Wissam Moussa\.<\/summary>/);
});

test("rss is well formed", async () => {
  const out = await buildSite({ "a.md": fixture("A", "2026-03-01"), "b.md": fixture("B", "2026-02-01") }, opts);
  const xml = readOut(out, "rss.xml");
  assert.match(xml, /^<\?xml/);
  assert.match(xml, /<feed xmlns="http:\/\/www\.w3\.org\/2005\/Atom"/);
  const entries = xml.split("<entry>").slice(1).map((e) => e.split("</entry>")[0]);
  assert.equal(entries.length, 2);
  for (const e of entries) {
    for (const tag of ["title", "link", "id", "updated"]) assert.match(e, new RegExp(`<${tag}[ >]`), `entry missing <${tag}>`);
  }
});

test("rss builds with no posts", async () => {
  const out = await buildSite({}, opts);
  assert.match(readOut(out, "rss.xml"), /<feed /);
});
