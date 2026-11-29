import { test } from "node:test";
import assert from "node:assert/strict";
import { buildSite, readOut } from "./helpers.js";

const fixture = (title, extra = "") => `---\ntitle: ${JSON.stringify(title)}\ndate: 2026-03-01\n${extra}---\nHello body.\n`;
const opts = { emptyPosts: true };

test("post renders at a clean URL", async () => {
  const out = await buildSite({ "hello-there.md": fixture("Hello there") }, opts);
  const html = readOut(out, "hello-there/index.html");
  assert.match(html, /<h1>Hello there<\/h1>/);
  assert.match(html, /<time datetime="2026-03-01">/);
  assert.match(html, /Hello body\./);
});

test("title and og tags are escaped", async () => {
  const out = await buildSite({ "fish.md": fixture('Fish & "Chips" <b>') }, opts);
  const html = readOut(out, "fish/index.html");
  assert.ok(!html.includes("<b>"), "raw <b> leaked");
  assert.match(html, /<title>Fish &amp; (&quot;|&#34;)Chips(&quot;|&#34;) &lt;b&gt;<\/title>/);
  assert.match(html, /<meta property="og:title" content="Fish &amp; (&quot;|&#34;)Chips(&quot;|&#34;) &lt;b&gt;">/);
});

test("missing description falls back to the site description", async () => {
  const out = await buildSite(
    { "plain.md": fixture("Plain"), "described.md": fixture("Described", "description: A custom summary.\n") },
    opts,
  );
  assert.match(readOut(out, "plain/index.html"), /<meta name="description" content="Essays and notes by Wissam Moussa\.">/);
  assert.match(readOut(out, "plain/index.html"), /<meta property="og:description" content="Essays and notes by Wissam Moussa\.">/);
  assert.match(readOut(out, "described/index.html"), /<meta name="description" content="A custom summary\.">/);
});

test("og:url is absolute and og:type distinguishes posts from the home page", async () => {
  const out = await buildSite({ "hello-there.md": fixture("Hello there") }, opts);
  const post = readOut(out, "hello-there/index.html");
  assert.match(post, /<meta property="og:url" content="https:\/\/wmoussa\.me\/hello-there\/">/);
  assert.match(post, /<meta property="og:type" content="article">/);
  assert.match(readOut(out, "index.html"), /<meta property="og:type" content="website">/);
});

test("code is highlighted at build time", async () => {
  const code = "```js\nconst cache = new Map();\nfunction memo(k) { return cache.get(k); }\n```\n";
  const out = await buildSite({ "code.md": `---\ntitle: Code\ndate: 2026-03-01\n---\n${code}` }, opts);
  const html = readOut(out, "code/index.html");
  assert.match(html, /<pre class="language-js"/);
  assert.match(html, /<span class="token /);
  assert.ok(!html.includes("<script"), "has a script tag");
});

test("wide content cannot widen the page", async () => {
  const out = await buildSite();
  const html = readOut(out, "index.html");
  assert.match(html, /pre\{[^}]*overflow-x:\s*auto/);
  assert.match(html, /overflow-wrap:\s*anywhere/);
});

test("post page links back to the home page", async () => {
  const out = await buildSite({ "hello-there.md": fixture("Hello there") }, opts);
  assert.match(readOut(out, "hello-there/index.html"), /<a href="\/">All writing<\/a>/);
});

test("template syntax inside Markdown code is published as written", async () => {
  const body = "Use `{{ name }}` in Jinja.\n\n```\ntoken: ${{ secrets.TOKEN }}\n{% if x %}yes{% endif %}\n{# note #}\n```\n";
  const out = await buildSite({ "tmpl.md": `---\ntitle: Templates\ndate: 2026-03-01\n---\n${body}` }, opts);
  const html = readOut(out, "tmpl/index.html");
  assert.ok(html.includes("{{ name }}"), "inline {{ name }} was swallowed");
  assert.ok(html.includes("${{ secrets.TOKEN }}"), "block {{ }} was swallowed");
  assert.ok(html.includes("{% if x %}yes{% endif %}"), "{% %} was swallowed");
  assert.ok(html.includes("{# note #}"), "{# #} was swallowed");
});

test("links in page text are visibly underlined, not faint", async () => {
  const out = await buildSite({}, opts);
  const css = readOut(out, "index.html");
  assert.match(css, /main a\{[^}]*text-decoration-color:\s*var\(--muted\)/);
});
