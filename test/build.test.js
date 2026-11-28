import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { buildSite } from "./helpers.js";

test("buildSite builds the site and produces index.html", async () => {
  const out = await buildSite();
  assert.ok(fs.existsSync(path.join(out, "index.html")));
});
