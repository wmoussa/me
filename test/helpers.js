import { execFile } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

/**
 * Copies src/ into a temp dir, adds extra posts, builds with Eleventy and
 * resolves with the absolute path of the output directory.
 * @param {Record<string, string>} [extraPosts] filename -> file contents
 * @param {{ emptyPosts?: boolean }} [options] emptyPosts removes the shipped posts first
 */
export async function buildSite(extraPosts = {}, options = {}) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "site-"));
  const input = path.join(tmp, "src");
  const output = path.join(tmp, "out");
  fs.cpSync(path.join(root, "src"), input, { recursive: true });

  const postsDir = path.join(input, "posts");
  if (options.emptyPosts) {
    for (const f of fs.readdirSync(postsDir)) {
      if (f.endsWith(".md")) fs.rmSync(path.join(postsDir, f));
    }
  }
  fs.mkdirSync(postsDir, { recursive: true });
  for (const [name, contents] of Object.entries(extraPosts)) {
    fs.writeFileSync(path.join(postsDir, name), contents);
  }

  const bin = path.join(root, "node_modules", ".bin", "eleventy");
  await new Promise((resolve, reject) => {
    execFile(
      bin,
      [
        `--input=${input}`,
        `--output=${output}`,
        `--config=${path.join(root, "eleventy.config.js")}`,
      ],
      { cwd: root },
      (err, _stdout, stderr) => (err ? reject(new Error(stderr || err.message)) : resolve()),
    );
  });
  return output;
}

export function readOut(outDir, relPath) {
  return fs.readFileSync(path.join(outDir, relPath), "utf8");
}
