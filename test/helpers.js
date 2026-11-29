import { execFile } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const tmpDirs = [];
process.on("exit", () => {
  for (const d of tmpDirs) fs.rmSync(d, { recursive: true, force: true });
});

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

/**
 * Copies src/ into a temp dir, adds extra posts, builds with Eleventy and
 * resolves with the absolute path of the output directory.
 * @param {Record<string, string>} [extraPosts] filename -> file contents
 * @param {{ emptyPosts?: boolean }} [options] emptyPosts removes the shipped posts first
 */
export async function buildSite(extraPosts = {}, options = {}) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "site-"));
  tmpDirs.push(tmp);
  const input = path.join(tmp, "src");
  const output = path.join(tmp, "out");
  fs.cpSync(path.join(root, "src"), input, { recursive: true });

  const postsDir = path.join(input, "posts");
  if (options.emptyPosts && fs.existsSync(postsDir)) {
    for (const f of fs.readdirSync(postsDir)) {
      if (f.endsWith(".md")) fs.rmSync(path.join(postsDir, f));
    }
  }
  fs.mkdirSync(postsDir, { recursive: true });
  for (const [name, contents] of Object.entries(extraPosts)) {
    fs.writeFileSync(path.join(postsDir, name), contents);
  }

  // Build from inside the temp dir so Eleventy treats it as the project root
  // (directory data files are not applied to inputs outside the cwd).
  fs.cpSync(path.join(root, "lib"), path.join(tmp, "lib"), { recursive: true });
  fs.copyFileSync(path.join(root, "package.json"), path.join(tmp, "package.json"));
  fs.copyFileSync(path.join(root, "eleventy.config.js"), path.join(tmp, "eleventy.config.js"));
  fs.symlinkSync(path.join(root, "node_modules"), path.join(tmp, "node_modules"), "dir");

  const bin = path.join(root, "node_modules", ".bin", "eleventy");
  await new Promise((resolve, reject) => {
    execFile(
      bin,
      ["--input=src", "--output=out"],
      { cwd: tmp },
      (err, _stdout, stderr) => (err ? reject(new Error(stderr || err.message)) : resolve()),
    );
  });
  return output;
}

export function readOut(outDir, relPath) {
  return fs.readFileSync(path.join(outDir, relPath), "utf8");
}
