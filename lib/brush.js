// Soft brush-stroke wallpapers as SVG strings. Pure and seeded: the same mood and
// seed always give the same bytes, so builds are reproducible.

const W = 400;
const H = 800;
const BRISTLES = 7;

// Each mood: palette, stroke count n, and [min, max] ranges for every stroke.
const STYLES = {
  calm: {
    palette: ["#9ec5d6", "#b7d7cf", "#c9dde8", "#a7c4c0"],
    n: 9,
    x: [-40, 160], y: [0, 800], angle: [-0.09, 0.09], length: [260, 460], curve: [-20, 20], width: [28, 64],
  },
  growth: {
    palette: ["#a9cf9a", "#c4dc9f", "#8fc1a4", "#d6e5a8"],
    n: 10,
    x: [0, 400], y: [440, 840], angle: [-1.7, -1.2], length: [180, 400], curve: [-35, 35], width: [22, 48],
  },
  warmth: {
    palette: ["#f0b58f", "#f2cf8e", "#e9a39a", "#f5d9b0"],
    n: 8,
    x: [0, 320], y: [0, 800], angle: [-1.5, 1.6], length: [200, 400], curve: [-80, 80], width: [40, 80],
  },
  focus: {
    palette: ["#9aa6d6", "#b4a9d6", "#8fb0d6", "#c3c7e6"],
    n: 15,
    x: [0, 400], y: [0, 720], angle: [1.45, 1.7], length: [90, 220], curve: [-7, 7], width: [14, 28],
  },
};

// Moods an author may pick in front matter.
export const MOODS = ["calm", "growth", "warmth", "focus"];

// The unpicked default: a soft mix of three moods.
const MIXED = [["calm", 5], ["warmth", 3], ["growth", 3]];

// mulberry32: tiny seeded random number generator returning floats in [0, 1).
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const round = (n) => Math.round(n * 10) / 10;
const between = (r, [lo, hi]) => lo + r() * (hi - lo);

// One brush stroke drawn as several slightly different bristle paths.
function stroke(r, style) {
  const x = between(r, style.x);
  const y = between(r, style.y);
  const angle = between(r, style.angle);
  const length = between(r, style.length);
  const curve = between(r, style.curve);
  const width = between(r, style.width);
  const colour = style.palette[Math.floor(r() * style.palette.length)];

  const nx = -Math.sin(angle);
  const ny = Math.cos(angle);
  let out = "";
  for (let i = 0; i < BRISTLES; i++) {
    const offset = (i - (BRISTLES - 1) / 2) * (width / BRISTLES) + (r() - 0.5) * 3;
    const len = length * (0.78 + r() * 0.22);
    const x0 = x + nx * offset;
    const y0 = y + ny * offset;
    const x1 = x0 + Math.cos(angle) * len;
    const y1 = y0 + Math.sin(angle) * len;
    const mx = (x0 + x1) / 2 + nx * curve;
    const my = (y0 + y1) / 2 + ny * curve;
    const opacity = 0.28 + r() * 0.3;
    out += `<path d="M${round(x0)} ${round(y0)}Q${round(mx)} ${round(my)} ${round(x1)} ${round(y1)}" stroke="${colour}" stroke-width="${round((width / BRISTLES) * 1.7)}" opacity="${round(opacity)}"/>`;
  }
  return out;
}

/** Returns a complete SVG string for a mood ("calm", "growth", "warmth", "focus" or "mixed"). */
export function art(mood, seed) {
  const r = rng(seed);
  let body = "";
  if (mood === "mixed") {
    for (const [name, count] of MIXED) {
      for (let i = 0; i < count; i++) body += stroke(r, STYLES[name]);
    }
  } else if (MOODS.includes(mood)) {
    for (let i = 0; i < STYLES[mood].n; i++) body += stroke(r, STYLES[mood]);
  } else {
    throw new Error(`Unknown mood "${mood}". Valid moods: ${MOODS.join(", ")}.`);
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" fill="none" stroke-linecap="round">${body}</svg>`;
}

/** Stable 32-bit unsigned hash of a string (FNV-1a), used to seed a page's strokes from its slug. */
export function seedFromString(text) {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}
