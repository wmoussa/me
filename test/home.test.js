import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { buildSite, readOut } from "./helpers.js";

const post = (title, date, extra = "") => `---\ntitle: ${JSON.stringify(title)}\ndate: ${date}\n${extra}---\nBody of ${title}.\n`;

test("home lists posts newest first", async () => {
  const out = await buildSite(
    {
      "jan.md": post("January piece", "2026-01-05"),
      "mar.md": post("March piece", "2026-03-01"),
      "feb.md": post("February piece", "2026-02-01"),
    },
    { emptyPosts: true },
  );
  const html = readOut(out, "index.html");
  const [m, f, j] = ["March piece", "February piece", "January piece"].map((t) => html.indexOf(t));
  assert.ok(m > -1 && m < f && f < j, `order wrong: ${m} ${f} ${j}`);
});

test("home shows short dates", async () => {
  const out = await buildSite({ "mar.md": post("March piece", "2026-03-01") }, { emptyPosts: true });
  const html = readOut(out, "index.html");
  assert.match(html, /Mar 2026/);
  assert.match(html, /datetime="2026-03-01"/);
});

test("drafts are excluded everywhere", async () => {
  const out = await buildSite(
    { "secret.md": post("Secret draft", "2026-03-01", "draft: true\n") },
    { emptyPosts: true },
  );
  assert.ok(!fs.existsSync(path.join(out, "secret", "index.html")));
  assert.ok(!readOut(out, "index.html").includes("Secret draft"));
});

test("same-date posts build and keep a stable order", async () => {
  const posts = {
    "a-one.md": post("Alpha one", "2026-03-01"),
    "b-two.md": post("Beta two", "2026-03-01"),
  };
  const first = readOut(await buildSite(posts, { emptyPosts: true }), "index.html");
  const second = readOut(await buildSite(posts, { emptyPosts: true }), "index.html");
  assert.ok(first.includes("Alpha one") && first.includes("Beta two"));
  assert.equal(first.indexOf("Alpha one") < first.indexOf("Beta two"), second.indexOf("Alpha one") < second.indexOf("Beta two"));
});

test("titles are escaped", async () => {
  const out = await buildSite({ "fish.md": post('Fish & "Chips" <b>', "2026-03-01") }, { emptyPosts: true });
  const html = readOut(out, "index.html");
  assert.ok(!html.includes("<b>"), "raw <b> leaked into the page");
  assert.match(html, /Fish &amp; (&quot;|&#34;)Chips(&quot;|&#34;) &lt;b&gt;/);
});

test("empty site still builds", async () => {
  const out = await buildSite({}, { emptyPosts: true });
  assert.match(readOut(out, "index.html"), /Wissam Moussa/);
});

test("page is static and self-contained", async () => {
  const out = await buildSite();
  const html = readOut(out, "index.html");
  assert.ok(!html.includes("<script"), "has a script tag");
  assert.ok(!html.includes('<link rel="stylesheet"'), "links an external stylesheet");
  assert.ok(!html.includes("@import"), "has an @import");
  assert.ok(!/src="https?:/.test(html), "loads a remote src");
  assert.ok(html.includes('<meta name="viewport"'));
  assert.ok(html.includes("<style>"));
  assert.ok(!html.includes("prefers-color-scheme"), "site should be light only");
  assert.match(html, /color-scheme:\s*light(?![ a-z])/);
  assert.ok(Buffer.byteLength(html) < 14000, `home is ${Buffer.byteLength(html)} bytes`);
});
