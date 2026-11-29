import { test } from "node:test";
import assert from "node:assert/strict";
import { art, seedFromString, MOODS } from "../lib/brush.js";

const ALL = [...MOODS, "mixed"];
const COLOURS = {
  calm: "#9ec5d6",
  growth: "#a9cf9a",
  warmth: "#f0b58f",
  focus: "#9aa6d6",
};

test("MOODS lists the four author moods", () => {
  assert.deepEqual(MOODS, ["calm", "growth", "warmth", "focus"]);
});

test("same mood and seed give identical svg", () => {
  for (const m of ALL) assert.equal(art(m, 7), art(m, 7));
});

test("different seeds give different svg", () => {
  for (const m of ALL) assert.notEqual(art(m, 1), art(m, 2));
});

test("every mood and mixed returns a valid, small svg", () => {
  for (const m of ALL) {
    const svg = art(m, 42);
    assert.ok(svg.startsWith("<svg"), `${m} does not start with <svg`);
    assert.ok(svg.endsWith("</svg>"), `${m} does not end with </svg>`);
    assert.ok(svg.includes('viewBox="0 0 400 800"'));
    assert.ok(svg.includes('preserveAspectRatio="xMidYMid slice"'));
    assert.ok(!svg.includes("<script"));
    assert.ok(Buffer.byteLength(svg) < 12000, `${m} is ${Buffer.byteLength(svg)} bytes`);
  }
});

test("strokes stay soft: no opacity above 0.6", () => {
  for (const m of ALL) {
    const values = [...art(m, 5).matchAll(/opacity="([\d.]+)"/g)].map((x) => Number(x[1]));
    assert.ok(values.length > 0, `${m} has no strokes`);
    assert.ok(Math.max(...values) <= 0.6, `${m} has opacity ${Math.max(...values)}`);
  }
});

test("moods use their own palettes", () => {
  for (const m of MOODS) {
    const svg = art(m, 3);
    for (const [other, colour] of Object.entries(COLOURS)) {
      if (other === m) continue;
      assert.ok(!svg.includes(colour), `${m} contains a ${other} colour`);
    }
  }
  const mixed = art("mixed", 3);
  const used = Object.values(COLOURS).filter((c) => mixed.includes(c));
  assert.ok(used.length >= 1);
});

test("unknown mood throws and lists the valid words", () => {
  assert.throws(() => art("nope", 1), /calm.*growth.*warmth.*focus/);
});

test("seedFromString is stable and varies", () => {
  assert.equal(seedFromString("principles"), seedFromString("principles"));
  assert.notEqual(seedFromString("a"), seedFromString("b"));
  assert.ok(Number.isInteger(seedFromString("x")) && seedFromString("x") >= 0);
});
