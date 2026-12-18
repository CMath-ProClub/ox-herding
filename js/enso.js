/* ==========================================================================
   enso.js — the shape of the ensō brush circle.

   Produces SVG path strings:
   - centerD:       the thin centerline of the stroke. The camera follows it
                    and the stages sit on it (getPointAtLength).
   - section(a, b): the filled, variable-width brush shape you actually see,
                    from a to b (0 = start, 1 = end of the stroke). The
                    stroke "draws itself" by asking for a longer section.

   Everything is generated from a fixed random seed, so the circle looks
   hand-made but is identical on every visit.
   ========================================================================== */

/** World coordinates (SVG user units). The world is 4000 × 4000. */
export const WORLD = { size: 4000, cx: 2000, cy: 2000, r: 1500 };

/** The brush starts at about 7 o'clock and travels clockwise. */
export const START_DEG = 120; // 0° = 3 o'clock, angles grow clockwise (screen y points down)
export const SWEEP_DEG = 340; // leaves a 20° gap before the start

const BASE_WIDTH = 46; // stroke width in world units at full ink

/* Small seeded random generator (mulberry32). */
function seeded(seed) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* Smooth random wobble: random values every `step` samples, eased between. */
function smoothNoise(count, step, amplitude, rand) {
  const knots = [];
  for (let i = 0; i <= Math.ceil(count / step) + 1; i++) knots.push((rand() * 2 - 1) * amplitude);
  const out = [];
  for (let i = 0; i <= count; i++) {
    const k = Math.floor(i / step);
    const f = (i % step) / step;
    const e = (1 - Math.cos(f * Math.PI)) / 2;
    out.push(knots[k] * (1 - e) + knots[k + 1] * e);
  }
  return out;
}

const rad = (deg) => (deg * Math.PI) / 180;

/**
 * Stroke width at position t (0 = brush touches down, 1 = brush lifts).
 * Heavy first press, gradually lighter, then the brush lifts off dry.
 */
export function widthAt(t) {
  const a = rad(START_DEG + SWEEP_DEG * t);
  const press = 1 + 0.35 * Math.exp(-t * 40);
  const body = 1 - 0.42 * t;
  const lift = t > 0.85 ? Math.pow(Math.max(0, 1 - (t - 0.85) / 0.15), 1.5) : 1;
  const wobble = 1 + 0.1 * Math.sin(a * 7 + 1.3) + 0.05 * Math.sin(a * 17);
  return Math.max(1.5, BASE_WIDTH * press * body * lift * wobble);
}

/** Radius of the centerline at angle a (radians) and position t. */
function radiusAt(a, t) {
  const { r } = WORLD;
  return r * (1 + 0.012 * Math.sin(3 * a + 0.7) + 0.007 * Math.sin(5 * a + 2.1)) + 60 * t ** 3;
}

/** Build the ensō. Returns { centerD, section, dry, headBox }. */
export function buildEnsoGeometry(samples = 540) {
  const { cx, cy } = WORLD;
  const rand = seeded(1180); // any number; change it for a differently wobbled circle
  const jitterOut = smoothNoise(samples, 6, 3, rand);
  const jitterIn = smoothNoise(samples, 6, 3, rand);

  const center = [];
  const outer = [];
  const inner = [];

  for (let i = 0; i <= samples; i++) {
    const t = i / samples;
    const a = rad(START_DEG + SWEEP_DEG * t);
    const r = radiusAt(a, t);
    const nx = Math.cos(a);
    const ny = Math.sin(a);
    const x = cx + r * nx;
    const y = cy + r * ny;
    const half = widthAt(t) / 2;
    const dry = 1 + 2.5 * Math.max(0, t - 0.8) * 5; // edges get rougher as the ink runs out

    center.push([x, y]);
    outer.push([x + nx * (half + jitterOut[i] * dry), y + ny * (half + jitterOut[i] * dry)]);
    inner.push([x - nx * (half + jitterIn[i] * dry), y - ny * (half + jitterIn[i] * dry)]);
  }

  const fmt = (p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
  const centerD = "M" + center.map(fmt).join("L");

  // Rounded start: an arc from the inner edge back around to the outer edge.
  const startHalf = widthAt(0) / 2;
  const outerS = outer.map(fmt), innerS = inner.map(fmt);
  const between = (pts, at) => {
    const i = Math.min(samples - 1, Math.floor(at)), f = at - i;
    return fmt([0, 1].map((k) => pts[i][k] * (1 - f) + pts[i + 1][k] * f));
  };
  const section = (a, b) => {
    const i0 = Math.max(0, Math.floor(a * samples));
    const end = Math.min(1, b) * samples;
    const i1 = Math.ceil(end); // whole samples before the brush tip
    if (i1 <= i0) return "";
    return "M" + outerS.slice(i0, i1).join("L") + "L" + between(outer, end) +
      "L" + between(inner, end) + "L" + innerS.slice(i0, i1).reverse().join("L") +
      (i0 === 0 ? `A${startHalf.toFixed(1)} ${startHalf.toFixed(1)} 0 0 1 ${outerS[0]}Z` : "Z");
  };

  const dry = buildDryStart(center, samples, rand);
  // the area around the opening stretch, where the dry-brush streaks are
  const head = center.slice(0, Math.ceil(HEAD_END * samples) + 1);
  const xs = head.map((p) => p[0]), ys = head.map((p) => p[1]), pad = 90;
  const x = Math.min(...xs) - pad, y = Math.min(...ys) - pad;
  const headBox = { x, y, width: Math.max(...xs) + pad - x, height: Math.max(...ys) + pad - y };
  return { centerD, section, dry, headBox };
}

/* ---------- Stage 1: the faint, broken start ----------
   In "Seeking the Ox" the trail is barely there. The opening stretch of the
   ensō is laid over with paper-colored streaks (gaps in dry ink) and a veil
   that fades out, so the path starts faint and broken and firms up as the
   search goes on. DRY_END is how far along the circle (0…1) that lasts. */
const DRY_END = 0.11;
export const HEAD_END = 0.14; // just past the last streak

function buildDryStart(center, samples, rand) {
  const fmt = (p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
  const last = Math.round(samples * DRY_END);
  const normal = (i) => {
    const a = rad(START_DEG + SWEEP_DEG * (i / samples));
    return [Math.cos(a), Math.sin(a)];
  };

  // Dry-brush streaks (kasure): thin slivers of paper showing through the
  // ink, each tapering to a point at both ends like the gap between two
  // bristles. Spacing, length and width are all irregular, and they are
  // thickest and most numerous where the brush first touches down.
  const streaks = [];
  const count = 46;
  for (let s = 0; s < count; s++) {
    const offset = (rand() * 2 - 1) * 0.9; // across the stroke (-1 … 1 of the half-width)
    const i0 = Math.round(Math.pow(rand(), 1.6) * last * 0.55);
    const len = Math.round(last * (0.18 + rand() * 0.55));
    const i1 = Math.min(Math.round(last * 1.15), i0 + len);
    if (i1 - i0 < 4) continue;
    const maxHalf = 0.7 + rand() * 2.6 * (1 - i0 / last); // wider near the start
    const left = [], right = [];
    for (let i = i0; i <= i1; i++) {
      const u = (i - i0) / (i1 - i0);
      const [nx, ny] = normal(i);
      const o = offset * (widthAt(i / samples) / 2);
      const h = maxHalf * Math.pow(Math.sin(Math.PI * u), 0.7);
      const cx = center[i][0] + nx * o, cy = center[i][1] + ny * o;
      left.push([cx + nx * h, cy + ny * h]);
      right.push([cx - nx * h, cy - ny * h]);
    }
    streaks.push({
      d: "M" + left.map(fmt).join("L") + "L" + right.reverse().map(fmt).join("L") + "Z",
      opacity: (0.55 + rand() * 0.45).toFixed(2),
    });
  }

  // Veil: one paper-colored stroke over the opening stretch, with a smooth
  // gradient from strong (faint ink) at the start to nothing. It starts a
  // little before the stroke so it also covers the brush's rounded tip.
  const tx = center[1][0] - center[0][0], ty = center[1][1] - center[0][1];
  const tl = Math.hypot(tx, ty) || 1;
  const back = widthAt(0) * 0.9;
  const tip = [center[0][0] - (tx / tl) * back, center[0][1] - (ty / tl) * back];
  const veilPts = [tip, ...center.slice(0, last + 1)];
  const veil = {
    d: "M" + veilPts.map(fmt).join("L"),
    x1: tip[0].toFixed(1), y1: tip[1].toFixed(1),
    x2: center[last][0].toFixed(1), y2: center[last][1].toFixed(1),
  };
  return { streaks, veil, width: (BASE_WIDTH * 1.4 + 10).toFixed(1) };
}

/* ---------- Finale: the stroke that closes the gap ----------
   Picks up just before the dry tail of the ensō and carries fresh ink around
   to meet the heavy first touch, so the circle is finally whole. */
export function buildClosingStroke(samples = 60) {
  const { cx, cy } = WORLD;
  const fmt = (p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
  const a0 = START_DEG + SWEEP_DEG - 8;
  const a1 = START_DEG + 360 + 5;
  const center = [], outer = [], inner = [];
  for (let i = 0; i <= samples; i++) {
    const u = i / samples;
    const a = rad(a0 + (a1 - a0) * u);
    const r = radiusAt(a, 1) * (1 - u) + radiusAt(a, 0) * u; // ease from the tail's radius to the start's
    const half = (4 + 30 * Math.pow(Math.sin(Math.PI * Math.min(1, u * 1.15)), 0.7)) / 2;
    const nx = Math.cos(a), ny = Math.sin(a);
    const x = cx + r * nx, y = cy + r * ny;
    center.push([x, y]);
    outer.push([x + nx * half, y + ny * half]);
    inner.push([x - nx * half, y - ny * half]);
  }
  return {
    centerD: "M" + center.map(fmt).join("L"),
    outlineD: "M" + outer.map(fmt).join("L") + "L" + inner.reverse().map(fmt).join("L") + "Z",
  };
}

/* ---------- The small ensō inside the finale's signature seal ----------
   Drawn the same way as the big one: a heavy, rounded first touch, ink
   thinning as it goes round, then the brush lifts just past the start.
   Coordinates fit a -130…130 box. Returns the outline as a path string. */
export function buildLoneEnso(samples = 220) {
  const rand = seeded(808);
  const START = 118, SWEEP = 332;
  const W = 21; // stroke width at full ink
  const jOut = smoothNoise(samples, 8, 0.9, rand);
  const jIn = smoothNoise(samples, 8, 0.9, rand);
  const width = (t) => {
    const a = rad(START + SWEEP * t);
    const press = 1 + 0.22 * Math.exp(-t * 18);
    const body = 1 - 0.38 * t;
    const lift = t > 0.84 ? Math.pow(Math.max(0, 1 - (t - 0.84) / 0.16), 0.9) : 1;
    const wobble = 1 + 0.07 * Math.sin(a * 3 + 0.4) + 0.04 * Math.sin(a * 7 + 1.9);
    return Math.max(0.6, W * press * body * lift * wobble);
  };
  const outer = [], inner = [];
  for (let i = 0; i <= samples; i++) {
    const t = i / samples;
    const a = rad(START + SWEEP * t);
    // slightly outward as it goes, so the tail passes just outside the start
    const r = 100 * (1 + 0.012 * Math.sin(3 * a + 0.7)) + 7 * t * t;
    const nx = Math.cos(a), ny = Math.sin(a);
    const x = r * nx, y = r * ny;
    const half = width(t) / 2;
    // edges fray as the ink runs out (but never wider than the stroke itself)
    const rough = (1 + 3 * Math.max(0, t - 0.65)) * Math.min(1, half / 4);
    outer.push([x + nx * (half + jOut[i] * rough), y + ny * (half + jOut[i] * rough)]);
    inner.push([x - nx * (half + jIn[i] * rough), y - ny * (half + jIn[i] * rough)]);
  }
  const fmt = (p) => `${p[0].toFixed(2)} ${p[1].toFixed(2)}`;
  const startHalf = width(0) / 2;
  const outline =
    "M" + outer.map(fmt).join("L") +
    "L" + inner.slice().reverse().map(fmt).join("L") +
    `A${startHalf.toFixed(2)} ${startHalf.toFixed(2)} 0 0 1 ${fmt(outer[0])}Z`;

  return outline;
}

/** Angle (degrees, unwrapped so it only increases) of a world point around the center. */
export function angleOf(x, y) {
  const deg = (Math.atan2(y - WORLD.cy, x - WORLD.cx) * 180) / Math.PI;
  return START_DEG + ((((deg - START_DEG) % 360) + 360) % 360);
}
