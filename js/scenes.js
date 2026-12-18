/* ==========================================================================
   scenes.js — builds each stage's ink scene, stroke by stroke.

   HOW THE LIVE BRUSHWORK WORKS
   Every stroke is a filled, tapered brush shape. Hidden behind it is a thin
   "mask" line along its center. As you scroll, each mask line extends from
   start to end (stroke-dashoffset), so the brush shape appears in the order
   it was painted. Washes (soft gray fills) fade in right after the strokes
   that come before them. journey.js calls scene.setDraw(0…1) from scroll.

   COORDINATES
   Each scene has its own local space: x = 0 is the stage's spot on the ensō,
   y = 0 is the ground (the ensō stroke), negative y is UP, +x is the
   direction of travel. A scene spans about x −500…500, y −650…0.

   LAYERS (2.5D parallax)
   far / mid / near / figures / fore. Far layers drift along with the camera
   (so they seem distant); fore moves against it (so it seems close).

   Every figure (boy, ox, villagers…) is its own <g data-name="…">.
   ========================================================================== */

import { svgEl } from "./render.js";

/* Set to false if the ink-edge texture filter slows down a weak laptop. */
export const USE_INK_FILTER = true;

const ink = (a) => `rgba(26,26,26,${a})`;

/* ---------- Shared <defs>: gradients and the ink-edge filter ---------- */
export function buildDefs() {
  const defs = svgEl("defs");
  const wash = (id, top) => {
    const g = svgEl("linearGradient", { id, x1: 0, y1: 0, x2: 0, y2: 1 });
    g.append(
      svgEl("stop", { offset: "0", "stop-color": "#1a1a1a", "stop-opacity": top }),
      svgEl("stop", { offset: "0.55", "stop-color": "#1a1a1a", "stop-opacity": top * 0.55 }),
      svgEl("stop", { offset: "1", "stop-color": "#1a1a1a", "stop-opacity": 0 })
    );
    defs.appendChild(g);
  };
  wash("wash-far", 0.13);
  wash("wash-mid", 0.24);
  wash("wash-near", 0.42);

  const mist = svgEl("radialGradient", { id: "mist" });
  mist.append(
    svgEl("stop", { offset: "0", "stop-color": "#f3ede1", "stop-opacity": 1 }),
    svgEl("stop", { offset: "0.6", "stop-color": "#f3ede1", "stop-opacity": 0.75 }),
    svgEl("stop", { offset: "1", "stop-color": "#f3ede1", "stop-opacity": 0 })
  );
  defs.appendChild(mist);

  // Stage 2: a drop of ink spreading on wet paper
  const bloom = svgEl("radialGradient", { id: "ink-bloom" });
  bloom.append(
    svgEl("stop", { offset: "0", "stop-color": "#1a1a1a", "stop-opacity": 0.55 }),
    svgEl("stop", { offset: "0.45", "stop-color": "#1a1a1a", "stop-opacity": 0.28 }),
    svgEl("stop", { offset: "0.8", "stop-color": "#1a1a1a", "stop-opacity": 0.08 }),
    svgEl("stop", { offset: "1", "stop-color": "#1a1a1a", "stop-opacity": 0 })
  );
  defs.appendChild(bloom);

  // Stage 3: the soft hole the cursor opens in the mist (used inside a mask: black = clear)
  const hole = svgEl("radialGradient", { id: "veil-hole" });
  hole.append(
    svgEl("stop", { offset: "0", "stop-color": "#000" }),
    svgEl("stop", { offset: "0.45", "stop-color": "#000" }),
    svgEl("stop", { offset: "1", "stop-color": "#fff" })
  );
  defs.appendChild(hole);

  // Rough edges for the red seals in the finale
  const sealRough = svgEl("filter", { id: "seal-rough", x: "-10%", y: "-10%", width: "120%", height: "120%" });
  sealRough.append(
    svgEl("feTurbulence", { type: "fractalNoise", baseFrequency: "0.06", numOctaves: "2", seed: "9", result: "noise" }),
    svgEl("feDisplacementMap", { in: "SourceGraphic", in2: "noise", scale: "9", xChannelSelector: "R", yChannelSelector: "G" })
  );
  defs.appendChild(sealRough);

  // Ink edge: a little turbulence pushes stroke edges around like ink in paper fibers.
  const f = svgEl("filter", { id: "ink-edge", x: "-5%", y: "-5%", width: "110%", height: "110%" });
  f.append(
    svgEl("feTurbulence", { type: "fractalNoise", baseFrequency: "0.07", numOctaves: "2", seed: "4", result: "noise" }),
    svgEl("feDisplacementMap", { in: "SourceGraphic", in2: "noise", scale: "3.5", xChannelSelector: "R", yChannelSelector: "G" })
  );
  defs.appendChild(f);
  return defs;
}

/* ---------- Small utilities ---------- */
function seeded(seed) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const fmt = (p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
const shift = (pts, dx, dy) => pts.map(([x, y]) => [x + dx, y + dy]);

/* Smooth curve through points (Catmull-Rom), sampled into a polyline. */
function smooth(points, per) {
  const out = [];
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] || points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] || p2;
    for (let j = 0; j < per; j++) {
      const t = j / per, t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map((k) =>
        0.5 * (2 * p1[k] + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 +
          (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3)
      ));
    }
  }
  out.push(points[points.length - 1]);
  return out;
}

/* A tapered brush shape along a curve. Returns { outline, center, length }. */
function brushShape(points, { w, taperIn, taperOut, phase }) {
  const pts = smooth(points, points.length > 12 ? 3 : 10);
  const lens = [0];
  for (let i = 1; i < pts.length; i++) {
    lens.push(lens[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  }
  const total = lens[lens.length - 1] || 1;
  const left = [], right = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
    let tx = b[0] - a[0], ty = b[1] - a[1];
    const tl = Math.hypot(tx, ty) || 1;
    tx /= tl; ty /= tl;
    const t = lens[i] / total;
    const tin = taperIn > 0 ? Math.min(1, t / taperIn) : 1;
    const tout = taperOut > 0 ? Math.min(1, (1 - t) / taperOut) : 1;
    const pressure = Math.pow(tin, 0.55) * Math.pow(tout, 0.75);
    const wobble = 1 + 0.13 * Math.sin(t * 11 + phase) + 0.06 * Math.sin(t * 29 + phase * 2);
    const half = Math.max(0.3, (w * pressure * wobble) / 2);
    left.push([pts[i][0] - ty * half, pts[i][1] + tx * half]);
    right.push([pts[i][0] + ty * half, pts[i][1] - tx * half]);
  }
  return {
    outline: "M" + left.map(fmt).join("L") + "L" + right.reverse().map(fmt).join("L") + "Z",
    center: "M" + pts.map(fmt).join("L"),
    length: total,
  };
}

/* ==========================================================================
   Pen: a group that strokes and washes are painted into.
   Each pen has its own mask so the strokes inside it can draw on.
   ========================================================================== */
class Pen {
  constructor(scene, parent, name, transform) {
    this.scene = scene;
    this.name = name;
    this.g = svgEl("g", { class: `pen pen--${name}`, "data-name": name, transform });
    const id = scene.uid(name);
    this.maskUrl = `url(#${id})`;
    this.strokes = []; // the items drawn through the mask
    this.state = "part";
    this.mask = svgEl("mask", { id, maskUnits: "userSpaceOnUse", x: -3000, y: -3000, width: 6000, height: 6000 });
    this.washG = svgEl("g", { class: "wash" });
    this.inkG = svgEl("g", { class: "ink", mask: this.maskUrl });
    this.g.append(this.mask, this.washG, this.inkG);
    parent.appendChild(this.g);
    scene.pens.push(this);
  }

  /** Masks are by far the slowest thing on the page, so a pen only uses its
      mask while it is being painted: "none" hides the ink, "done" shows it plain. */
  setState(state) {
    if (state === this.state) return;
    this.state = state;
    this.inkG.style.display = state === "none" ? "none" : "";
    if (state === "part") this.inkG.setAttribute("mask", this.maskUrl);
    else this.inkG.removeAttribute("mask");
  }

  /** A brush stroke through points. */
  stroke(points, { w = 5, taperIn = 0.15, taperOut = 0.45, tone = 0.88, weight } = {}) {
    const shape = brushShape(points, { w, taperIn, taperOut, phase: this.scene.rand() * 6 });
    this.inkG.appendChild(svgEl("path", { d: shape.outline, fill: ink(tone) }));
    const reveal = svgEl("path", {
      d: shape.center,
      fill: "none",
      stroke: "#fff",
      "stroke-width": (w * 1.35 + 4).toFixed(1),
      pathLength: 1,
      "stroke-dasharray": "1 1",
      "stroke-dashoffset": 1,
    });
    this.mask.appendChild(reveal);
    const item = { kind: "stroke", el: reveal, weight: weight ?? Math.max(0.5, Math.min(4, shape.length / 110)) };
    this.scene.items.push(item);
    this.strokes.push(item);
    return this;
  }

  /** A blot of ink (head, hoofprint, blossom). */
  dot(x, y, r, tone = 0.9) {
    return this.stroke([[x - r * 0.45, y + r * 0.15], [x + r * 0.45, y - r * 0.15]], {
      w: r * 2, taperIn: 0.45, taperOut: 0.45, tone, weight: 0.3,
    });
  }

  /** A plain round-ended line whose shape can change later (e.g. a rope that
      goes slack or taut). It still draws itself on like the other strokes. */
  line(points, { w = 2.6, tone = 0.88 } = {}) {
    const el = svgEl("path", {
      d: "M" + points.map(fmt).join("L"),
      fill: "none",
      stroke: ink(tone),
      "stroke-width": w,
      "stroke-linecap": "round",
      pathLength: 1,
      "stroke-dasharray": "1 1",
      "stroke-dashoffset": 1,
    });
    this.g.appendChild(el);
    this.scene.items.push({ kind: "stroke", el, weight: 1 });
    return el;
  }

  /** An invisible point that interactions can locate on screen (a hand, a nose). */
  marker(x, y) {
    const el = svgEl("circle", { cx: x, cy: y, r: 0.5, fill: "none", class: "marker" });
    this.g.appendChild(el);
    return el;
  }

  /** A soft fill that fades in after the strokes before it. */
  wash(d, fill, opacity = 1) {
    const el = svgEl("path", { d, fill, opacity: 0 });
    this.washG.appendChild(el);
    this.scene.items.push({ kind: "wash", el, weight: 0.9, max: opacity });
    return el;
  }

  /** A nested group (e.g. one figure) with its own position, scale, flip, tilt. */
  child(name, { x = 0, y = 0, s = 1, flip = false, tilt = 0 } = {}) {
    const t = `translate(${x} ${y}) rotate(${tilt}) scale(${flip ? -s : s} ${s})`;
    return new Pen(this.scene, this.g, name, t);
  }
}

/* ==========================================================================
   Scene: one stage's drawing. journey.js uses root, setDraw, setParallax, tick.
   ========================================================================== */
class Scene {
  constructor(stage) {
    this.id = stage.id;
    this.rand = seeded(stage.id * 977);
    this.root = svgEl("g", { class: "scene", id: `scene-${stage.id}`, "data-stage": stage.id });
    this.items = [];
    this.layers = [];
    this.pens = [];
    this.mists = [];
    this.refs = {}; // named parts that interactions.js can reach (e.g. refs.stormMist)
    this.mode = "brush"; // "brush" = painted stroke by stroke; "fade" = the finished scene fades in
    this.count = 0;
    this.lastP = -1;

    this.inkRoot = svgEl("g", { class: "scene__ink", filter: USE_INK_FILTER ? "url(#ink-edge)" : null });
    this.root.appendChild(this.inkRoot);
  }

  uid(name) { return `s${this.id}-${name}-${this.count++}`; }

  layer(name, depth) {
    const pen = new Pen(this, this.inkRoot, name);
    pen.depth = depth;
    this.layers.push(pen);
    return pen;
  }

  /** A drifting band of paper-colored mist, placed over a pen (or inside an SVG group). */
  mist(target, x, y, w, h, opacity = 0.85, drift = 30) {
    const el = svgEl("ellipse", { cx: x, cy: y, rx: w / 2, ry: h / 2, fill: "url(#mist)", opacity });
    (target.g || target).appendChild(el);
    this.mists.push({ el, drift, speed: 0.04 + this.rand() * 0.05, phase: this.rand() * 6.28 });
    return el;
  }

  /** Turn creation order into overlapping start/end times on 0…1. */
  finalize() {
    let at = 0;
    for (const it of this.items) {
      it.start = at;
      it.end = at + it.weight;
      at += it.weight * 0.72;
    }
    const total = Math.max(...this.items.map((i) => i.end), 1);
    for (const it of this.items) { it.start /= total; it.end /= total; }
    this.pens = this.pens.filter((pen) => pen.strokes.length);
    for (const pen of this.pens) {
      pen.start = Math.min(...pen.strokes.map((i) => i.start));
      pen.end = Math.max(...pen.strokes.map((i) => i.end));
    }

    if (this.mode === "fade") {
      // Everything is already painted; the whole scene just fades in.
      for (const it of this.items) {
        if (it.kind === "stroke") it.el.setAttribute("stroke-dashoffset", 0);
        else it.el.setAttribute("opacity", it.max);
      }
      for (const pen of this.pens) pen.setState("done");
      this.inkRoot.setAttribute("opacity", 0);
    }
    return this;
  }

  /** Draw the scene up to p (0 = blank, 1 = finished). */
  setDraw(p) {
    p = clamp01(p);
    if (Math.abs(p - this.lastP) < 0.0005) return;
    this.lastP = p;
    if (this.mode === "fade") {
      const e = p * p * (3 - 2 * p); // smoothstep: very gentle start and finish
      this.inkRoot.setAttribute("opacity", e.toFixed(3));
      return;
    }
    for (const pen of this.pens) pen.setState(p <= pen.start ? "none" : p >= pen.end - 1e-6 ? "done" : "part");
    for (const it of this.items) {
      const local = clamp01((p - it.start) / (it.end - it.start));
      if (local === it.local) continue; // already painted, or not started
      it.local = local;
      if (it.kind === "stroke") it.el.setAttribute("stroke-dashoffset", (1 - local).toFixed(4));
      else it.el.setAttribute("opacity", (local * it.max).toFixed(3));
    }
  }

  /** d = how far the camera is past this stage, in world units. */
  setParallax(d) {
    if (d === this.lastD) return;
    this.lastD = d;
    for (const l of this.layers) {
      if (l.depth) l.g.setAttribute("transform", `translate(${(d * l.depth).toFixed(1)} 0)`);
    }
  }

  /** Slow mist drift (time in seconds). */
  tick(time) {
    for (const m of this.mists) {
      m.el.setAttribute("transform", `translate(${(Math.sin(time * m.speed + m.phase) * m.drift).toFixed(1)} 0)`);
    }
  }
}

/* ==========================================================================
   The ink kit: landscape pieces and figures
   ========================================================================== */

/** A mountain range: wash + ridgeline stroke (+ texture strokes if `cun`). */
function mountains(scene, pen, { x0, x1, base = 0, peaks, wash = "url(#wash-mid)", tone = 0.55, w = 4, cun = false }) {
  // Each main peak gets two lower shoulders and a lean, so ridges are uneven
  // like brushed mountains rather than smooth hills.
  const shapes = [];
  for (const [px, ph, pw] of peaks) {
    const lean = (scene.rand() - 0.5) * 0.5;
    shapes.push([px, ph, pw * 0.7, lean]);
    shapes.push([px - pw * (0.5 + scene.rand() * 0.3), ph * (0.45 + scene.rand() * 0.25), pw * 0.4, lean]);
    shapes.push([px + pw * (0.5 + scene.rand() * 0.3), ph * (0.4 + scene.rand() * 0.25), pw * 0.45, lean]);
  }
  const heightAt = (x) => {
    let h = 0;
    for (const [px, ph, pw, lean] of shapes) {
      const u = (x - px) / pw;
      const k = u < 0 ? 1 + lean : 1 - lean; // steeper on one side
      h = Math.max(h, ph * Math.exp(-(Math.abs(u * k) ** 1.7)));
    }
    return h;
  };
  const pts = [];
  let wob = 0;
  for (let x = x0; x <= x1; x += 18) {
    const h = heightAt(x);
    wob = wob * 0.6 + (scene.rand() - 0.5) * 0.4;
    pts.push([x, base - h * (1 + wob * 0.12) - (scene.rand() - 0.5) * Math.min(10, h * 0.05)]);
  }
  pen.wash(`M${x0} ${base}L` + pts.map(fmt).join("L") + `L${x1} ${base}Z`, wash);
  pen.stroke(pts, { w, tone, taperIn: 0.08, taperOut: 0.12 });
  if (cun) {
    // Short texture strokes down the slopes, as in Chinese landscape painting.
    for (const [px, ph, pw] of peaks) {
      for (let k = 0; k < 3; k++) {
        const sx = px - pw * (0.12 + k * 0.2);
        const sy = base - heightAt(sx) + 10;
        pen.stroke([[sx, sy], [sx - 12, sy + ph * 0.18], [sx - 30, sy + ph * 0.32]], {
          w: w * 0.9, tone: tone * 0.7, taperIn: 0.1, taperOut: 0.8,
        });
      }
    }
  }
}

function grass(scene, pen, x, count = 5, h = 26) {
  for (let i = 0; i < count; i++) {
    const gx = x + (scene.rand() - 0.5) * 40;
    const lean = (scene.rand() - 0.3) * h * 0.8;
    pen.stroke([[gx, 0], [gx + lean * 0.3, -h * 0.55], [gx + lean, -h * (0.8 + scene.rand() * 0.4)]], {
      w: 2.6, taperIn: 0.05, taperOut: 0.9, tone: 0.7, weight: 0.25,
    });
  }
}

function birds(pen, list) {
  for (const [x, y, s] of list) {
    pen.stroke([[x - 9 * s, y - 3 * s], [x - 3 * s, y - 1 * s], [x, y + 2 * s]], { w: 2 * s, taperIn: 0.2, taperOut: 0.1, tone: 0.75, weight: 0.2 });
    pen.stroke([[x, y + 2 * s], [x + 4 * s, y - 2 * s], [x + 10 * s, y - 4 * s]], { w: 2 * s, taperIn: 0.1, taperOut: 0.6, tone: 0.75, weight: 0.2 });
  }
}

function river(scene, pen, x0, x1, rows) {
  rows.forEach((y, i) => {
    const pts = [];
    for (let x = x0 + i * 30; x <= x1 - i * 20; x += 70) pts.push([x, y + Math.sin(x * 0.01 + i) * 4]);
    pen.stroke(pts, { w: 3 - i * 0.4, tone: 0.5, taperIn: 0.2, taperOut: 0.3 });
  });
}

/* The boy. Feet at (0,0), facing +x, about 95 tall. */
function boy(parent, name, { pose = "stand", ...place }) {
  const p = parent.child(name, place);
  const seated = pose === "sit" || pose === "ride";
  const dy = seated ? 26 : 0; // seated: upper body sits lower
  const up = (pts) => shift(pts, 0, dy);

  // straw hat, head, robe
  p.stroke(up([[-16, -81], [-2, -95], [16, -81]]), { w: 5, taperIn: 0.2, taperOut: 0.3 });
  p.stroke(up([[-21, -80], [0, -82], [20, -79]]), { w: 3, taperIn: 0.2, taperOut: 0.2 });
  p.dot(1, -73 + dy, 5);
  p.stroke(up([[2, -69], [5, -50], [4, -30]]), { w: 5 });
  p.stroke(up([[-3, -69], [-10, -48], [-14, -30]]), { w: 5 });
  if (!seated) p.stroke([[-15, -30], [-4, -28], [5, -30]], { w: 3, taperIn: 0.3, taperOut: 0.3 });

  if (pose === "stand") {
    p.stroke([[-8, -29], [-9, -14], [-11, 0]], { w: 4, taperOut: 0.2 });
    p.stroke([[0, -29], [2, -14], [4, 0]], { w: 4, taperOut: 0.2 });
    p.stroke([[1, -64], [7, -50], [8, -40]], { w: 4 });
  } else if (pose === "walk") {
    p.stroke([[-8, -29], [-14, -14], [-19, 0]], { w: 4, taperOut: 0.2 });
    p.stroke([[0, -29], [6, -14], [12, 0]], { w: 4, taperOut: 0.2 });
    p.stroke([[-1, -64], [-8, -52], [-15, -45]], { w: 4 });
  } else if (pose === "pull") {
    p.stroke([[-8, -29], [-11, -14], [-15, 0]], { w: 4, taperOut: 0.2 });
    p.stroke([[0, -29], [10, -14], [19, 0]], { w: 4, taperOut: 0.2 });
    p.stroke([[1, -64], [14, -58], [27, -56]], { w: 4 });
    p.stroke([[0, -60], [12, -54], [25, -52]], { w: 3.5 });
  } else if (pose === "sit") {
    p.stroke([[-18, -4], [0, 0], [18, -5]], { w: 6, taperIn: 0.3, taperOut: 0.3 });
    p.stroke(up([[1, -62], [8, -48], [12, -38]]), { w: 4 });
  } else if (pose === "ride") {
    p.stroke([[-4, -4], [6, 10], [4, 28]], { w: 4, taperOut: 0.2 });
    p.stroke(up([[1, -63], [10, -68], [15, -72]]), { w: 4 });
    p.stroke(up([[10, -76], [38, -64]]), { w: 2.2, taperIn: 0.05, taperOut: 0.05 }); // flute
  }
  return p;
}

/* The ox. Feet at (0,0), facing +x, about 190 long. */
function ox(parent, name, { pose = "stand", ...place }) {
  const p = parent.child(name, place);
  const strain = pose === "strain";
  const hd = strain ? 26 : 0; // head lowered when straining

  p.stroke([[-82, -70], [-52, -87], [0, -85], [44, -89], [62, -80]], { w: 7, taperIn: 0.1, taperOut: 0.2 });
  p.wash("M-82 -70 C-60 -90 40 -92 62 -80 L64 -54 C30 -40 -40 -38 -74 -46 Z", ink(0.2));
  p.stroke([[-82, -70], [-88, -56], [-74, -45]], { w: 6, taperIn: 0.2, taperOut: 0.3 });
  p.stroke([[-72, -45], [-30, -39], [20, -42], [54, -50]], { w: 5, taperIn: 0.2, taperOut: 0.3 });
  // head and horns
  p.stroke(shift([[62, -80], [80, -70], [96, -52], [99, -42]], 0, hd * 0.4).map(([x, y], i) => [x, y + (i > 1 ? hd * 0.6 : 0)]), { w: 7, taperOut: 0.3 });
  p.stroke(shift([[99, -42], [86, -44], [66, -58]], 0, hd), { w: 5, taperIn: 0.2 });
  p.stroke(shift([[72, -80], [66, -97], [52, -103]], 0, hd * 0.5), { w: 4.5, taperIn: 0.1, taperOut: 0.9 });
  p.stroke(shift([[80, -78], [92, -95], [104, -99]], 0, hd * 0.5), { w: 4.5, taperIn: 0.1, taperOut: 0.9 });
  p.dot(86, -64 + hd * 0.8, 3);
  // legs
  const walk = pose === "walk" ? 10 : 0;
  const brace = strain ? -14 : 0;
  p.stroke([[40, -48], [42 + walk + brace, -22], [40 + walk * 1.6 + brace * 1.8, 0]], { w: 6, taperOut: 0.2 });
  p.stroke([[54, -50], [58 - walk + brace, -24], [60 - walk * 1.2 + brace * 1.6, 0]], { w: 6, taperOut: 0.2 });
  p.stroke([[-66, -46], [-70 - walk, -22], [-74 - walk * 1.4, 0]], { w: 6, taperOut: 0.2 });
  p.stroke([[-52, -42], [-48 + walk, -20], [-50 + walk * 1.6, 0]], { w: 6, taperOut: 0.2 });
  // tail
  p.stroke([[-84, -66], [-97, -44], [-94, -18]], { w: 3, taperIn: 0.1, taperOut: 0.7 });
  return p;
}

/* Wanderer for Stage 10: round-bellied, staff, gourd, sack. */
function wanderer(parent, name, place) {
  const p = parent.child(name, place);
  p.dot(2, -90, 7.5);
  p.stroke([[-16, -76], [-30, -66], [-26, -48]], { w: 13, tone: 0.55, taperIn: 0.3, taperOut: 0.4 }); // sack
  p.stroke([[-4, -82], [-12, -58], [-12, -32]], { w: 5 });
  p.stroke([[4, -80], [18, -64], [20, -46], [6, -32]], { w: 6, taperIn: 0.2, taperOut: 0.3 }); // belly
  p.stroke([[-8, -32], [-10, -14], [-15, 0]], { w: 4.5, taperOut: 0.2 });
  p.stroke([[3, -32], [8, -14], [13, 0]], { w: 4.5, taperOut: 0.2 });
  p.stroke([[3, -74], [15, -64], [24, -62]], { w: 4.5 });
  p.stroke([[26, -108], [24, -54], [22, 0]], { w: 3, taperIn: 0.05, taperOut: 0.1 }); // staff
  p.dot(29, -98, 4.5);
  p.dot(30, -88, 6.5); // gourd
  p.stroke([[-1, -86], [3, -84], [7, -86]], { w: 1.6, taperIn: 0.3, taperOut: 0.3, tone: 0.9, weight: 0.2 }); // smile
  return p;
}

function villager(parent, name, place) {
  const p = parent.child(name, place);
  p.dot(0, -68, 5.5);
  p.stroke([[2, -62], [4, -42], [7, -26]], { w: 5 });
  p.stroke([[-2, -62], [-8, -42], [-11, -26]], { w: 5 });
  p.stroke([[-12, -26], [-2, -24], [8, -26]], { w: 3, taperIn: 0.3, taperOut: 0.3 });
  p.stroke([[-6, -25], [-7, -12], [-8, 0]], { w: 4, taperOut: 0.2 });
  p.stroke([[2, -25], [3, -12], [4, 0]], { w: 4, taperOut: 0.2 });
  p.stroke([[2, -58], [10, -48], [14, -40]], { w: 3.5 });
  return p;
}

function house(parent, name, place) {
  const p = parent.child(name, place);
  p.wash("M-54 -60 L0 -88 L54 -60 Z", ink(0.22));
  p.stroke([[-56, -58], [-20, -78], [0, -88], [22, -77], [56, -58]], { w: 7, taperIn: 0.1, taperOut: 0.15 });
  p.stroke([[-40, -58], [-40, -28], [-40, 0]], { w: 4, taperIn: 0.05, taperOut: 0.05 });
  p.stroke([[40, -58], [40, -28], [40, 0]], { w: 4, taperIn: 0.05, taperOut: 0.05 });
  p.stroke([[-9, 0], [-9, -30], [9, -30], [9, 0]], { w: 2.5, tone: 0.7 });
  return p;
}

function hut(parent, name, place) {
  const p = parent.child(name, place);
  p.wash("M-78 -72 L0 -128 L78 -72 Z", ink(0.25));
  p.stroke([[-80, -70], [-30, -106], [0, -128], [34, -104], [80, -70]], { w: 9, taperIn: 0.1, taperOut: 0.15 });
  for (let i = 0; i < 6; i++) {
    const x = -52 + i * 21;
    p.stroke([[x * 0.4, -118 + Math.abs(x) * 0.2], [x, -78]], { w: 2, tone: 0.55, weight: 0.3 });
  }
  p.stroke([[-60, -72], [-60, 0]], { w: 4.5, taperIn: 0.05, taperOut: 0.05 });
  p.stroke([[60, -72], [60, 0]], { w: 4.5, taperIn: 0.05, taperOut: 0.05 });
  p.stroke([[-24, 0], [-24, -48], [20, -48], [20, 0]], { w: 3, tone: 0.75 });
  p.wash("M-22 -46 L18 -46 L18 0 L-22 0 Z", ink(0.5));
  return p;
}

function tree(scene, parent, name, { kind = "pine", ...place }) {
  const p = parent.child(name, place);
  p.stroke([[0, 0], [6, -50], [-8, -110], [4, -170], [-2, -200]], { w: 13, taperIn: 0, taperOut: 0.6, tone: 0.85 });
  const branches = [
    [[-4, -110], [-40, -136], [-78, -134]],
    [[2, -150], [36, -176], [70, -178]],
    [[0, -80], [34, -96], [62, -92]],
    [[-2, -186], [-28, -210], [-50, -214]],
  ];
  for (const b of branches) p.stroke(b, { w: 6, taperOut: 0.8 });

  if (kind === "pine") {
    for (const b of branches) {
      const [x, y] = b[2];
      for (let i = 0; i < 6; i++) {
        p.stroke([[x - 30 + i * 4, y - 6 + i * 2], [x + 12 + i * 3, y - 10 + i * 2]], { w: 3.5, tone: 0.7, weight: 0.15 });
      }
    }
  } else if (kind === "blossom") {
    for (const b of branches) {
      for (let i = 0; i < 9; i++) {
        const [x, y] = b[1 + (i % 2)];
        p.dot(x + (scene.rand() - 0.5) * 60, y + (scene.rand() - 0.5) * 40, 3 + scene.rand() * 4, 0.35 + scene.rand() * 0.3);
      }
    }
  } else if (kind === "maple") {
    // clusters of small three-point leaves
    for (const b of branches) {
      for (let i = 0; i < 6; i++) {
        const [bx, by] = b[1 + (i % 2)];
        const x = bx + (scene.rand() - 0.5) * 56, y = by + (scene.rand() - 0.5) * 34;
        const tone = 0.4 + scene.rand() * 0.3;
        for (const ang of [-150, -90, -30]) {
          const r = (ang * Math.PI) / 180;
          p.stroke([[x, y], [x + Math.cos(r) * 9, y + Math.sin(r) * 9]], { w: 4, taperIn: 0.1, taperOut: 0.9, tone, weight: 0.1 });
        }
      }
    }
  } else if (kind === "willow") {
    for (let i = 0; i < 9; i++) {
      const x = -70 + i * 18;
      const y = -190 + Math.abs(x) * 0.5;
      p.stroke([[x, y], [x + 6, y + 50], [x + 4, y + 110]], { w: 2.2, tone: 0.6, taperIn: 0.05, taperOut: 0.9, weight: 0.3 });
    }
  }
  return p;
}

function moon(scene, pen, cx, cy, r) {
  pen.wash(`M${cx - r} ${cy}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0Z`, ink(0.04));
  const pts = [];
  for (let a = -100; a <= 250; a += 15) pts.push([cx + r * Math.cos((a * Math.PI) / 180), cy + r * Math.sin((a * Math.PI) / 180)]);
  pen.stroke(pts, { w: 2.5, tone: 0.6, taperIn: 0.1, taperOut: 0.3 });
}

/* Split-hoof prints along the ground. Each gets an invisible, larger touch
   target (class "hit") so it can be hovered or tapped. Returns the targets. */
function hoofprints(pen, x0, x1, step) {
  const targets = [];
  let i = 0;
  for (let x = x0; x <= x1; x += step, i++) {
    const y = i % 2 ? -8 : -24;
    // two halves of a cloven hoof, slightly crescent-shaped
    pen.stroke([[x - 2, y + 5], [x - 5, y], [x - 2, y - 6]], { w: 7, taperIn: 0.3, taperOut: 0.4, tone: 0.82, weight: 0.3 });
    pen.stroke([[x + 6, y + 5], [x + 9, y], [x + 6, y - 6]], { w: 7, taperIn: 0.3, taperOut: 0.4, tone: 0.82, weight: 0.3 });
    const hit = svgEl("circle", { cx: x + 2, cy: y, r: 26, fill: "none", class: "hit", "data-x": x + 2, "data-y": y });
    pen.g.appendChild(hit);
    targets.push(hit);
  }
  return targets;
}

function rocks(pen, x, s = 1) {
  pen.wash(`M${x - 50 * s} 0 Q${x - 40 * s} ${-50 * s} ${x} ${-56 * s} Q${x + 46 * s} ${-44 * s} ${x + 54 * s} 0Z`, ink(0.28));
  pen.stroke([[x - 52 * s, 0], [x - 38 * s, -48 * s], [x, -56 * s], [x + 44 * s, -42 * s], [x + 54 * s, 0]], { w: 5, taperIn: 0.1, taperOut: 0.2 });
  pen.stroke([[x - 8 * s, -50 * s], [x - 16 * s, -24 * s]], { w: 3, tone: 0.6 });
}

/* ==========================================================================
   The ten compositions
   ========================================================================== */
const COMPOSE = {
  1(sc) { // Seeking: small boy, vast empty mountains, heavy mist
    const far = sc.layer("far", 0.5), mid = sc.layer("mid", 0.25), near = sc.layer("near", 0.08);
    const fig = sc.layer("figures", 0), fore = sc.layer("fore", -0.2);
    mountains(sc, far, { x0: -720, x1: 720, base: -40, peaks: [[-380, 540, 140], [-110, 610, 150], [260, 500, 150], [560, 430, 130]], wash: "url(#wash-far)", tone: 0.35, w: 3 });
    sc.mist(far, 0, -300, 1500, 170, 0.9, 40);
    mountains(sc, mid, { x0: -620, x1: 620, base: -10, peaks: [[-480, 330, 120], [-180, 270, 110], [190, 370, 140], [470, 250, 110]], tone: 0.55, w: 4.5, cun: true });
    sc.mist(mid, -100, -90, 1500, 180, 0.95, 50);
    sc.mist(mid, 200, -200, 900, 110, 0.7, 60);
    mountains(sc, near, { x0: -560, x1: -170, base: 0, peaks: [[-390, 130, 90]], wash: "url(#wash-near)", tone: 0.8, w: 6, cun: true });

    // "…from the evening maples, a cicada's thin song."
    const maple = tree(sc, near, "maple", { x: -235, y: -30, s: 0.75, kind: "maple" });
    maple.dot(5, -78, 3.2, 0.95); // the cicada on the trunk
    maple.stroke([[6, -76], [14, -66]], { w: 2.4, tone: 0.55, taperOut: 0.8, weight: 0.15 });

    // The boy, small, carrying the rope he hopes to use
    const b = boy(fig, "boy", { x: 10, s: 0.82 });
    b.stroke([[7, -44], [14, -38], [11, -30], [3, -33], [6, -42]], { w: 2, tone: 0.7, taperIn: 0.1, taperOut: 0.1, weight: 0.3 });
    b.stroke([[10, -31], [12, -18], [8, -8]], { w: 1.6, tone: 0.6, taperOut: 0.9, weight: 0.2 });

    grass(sc, fore, -240, 6);
    grass(sc, fore, 180, 4);
    sc.mist(fore, 0, -20, 1300, 70, 0.6, 30);

    // Mist that only rises when the viewer moves the cursor fast (see interactions.js)
    const storm = svgEl("g", { class: "storm-mist", opacity: 0 });
    fore.g.appendChild(storm);
    sc.mist(storm, -40, -70, 700, 220, 1, 60);
    sc.mist(storm, 260, -180, 800, 260, 1, 80);
    sc.mist(storm, -320, -260, 700, 240, 1, 70);
    sc.mist(storm, 60, -360, 1100, 260, 0.9, 90);
    sc.refs.stormMist = storm;
  },

  2(sc) { // Finding the tracks: a stream, grass, hoofprints inking themselves along the path
    const far = sc.layer("far", 0.5), mid = sc.layer("mid", 0.25), near = sc.layer("near", 0.08);
    const fig = sc.layer("figures", 0), fore = sc.layer("fore", -0.2);
    mountains(sc, far, { x0: -700, x1: 700, base: -30, peaks: [[-300, 420, 160], [150, 470, 170], [520, 360, 130]], wash: "url(#wash-far)", tone: 0.32, w: 3 });
    sc.mist(far, 0, -170, 1500, 160, 0.85, 40);
    mountains(sc, mid, { x0: -600, x1: 600, base: -10, peaks: [[-420, 200, 120], [380, 240, 130]], tone: 0.5, w: 4 });
    tree(sc, mid, "tree", { x: 420, y: -10, s: 0.9, kind: "pine" });
    river(sc, near, -560, -90, [-12, -26, -42]);
    grass(sc, near, -60, 5);
    boy(fig, "boy", { x: -235, s: 1.05, pose: "walk" });
    const prints = fig.child("hoofprints");
    sc.refs.prints = hoofprints(prints, -160, 330, 54);
    sc.refs.bloomLayer = prints.g;
    grass(sc, fore, 250, 5);
    sc.mist(fore, -200, -30, 900, 60, 0.5, 30);
  },

  3(sc) { // Seeing the ox: half-hidden behind a tree, oriole on a branch, willows by the bank
    const far = sc.layer("far", 0.5), mid = sc.layer("mid", 0.25), near = sc.layer("near", 0.08);
    const fig = sc.layer("figures", 0), fore = sc.layer("fore", -0.2);
    mountains(sc, far, { x0: -700, x1: 700, base: -30, peaks: [[-420, 380, 150], [0, 440, 170], [420, 400, 140]], wash: "url(#wash-far)", tone: 0.3, w: 3 });
    sc.mist(far, 0, -150, 1500, 150, 0.85, 40);
    tree(sc, mid, "willow", { x: -360, y: -6, s: 1.05, kind: "willow" });
    river(sc, mid, -560, -180, [-14, -28]);
    ox(near, "ox", { x: 210, s: 1.15 });

    // A veil of mist over the ox. Its mask has a soft hole that follows the
    // cursor (interactions.js), so the ox can only be partly seen.
    const veilMask = svgEl("mask", { id: "s3-veil-mask", maskUnits: "userSpaceOnUse", x: -1500, y: -1500, width: 3000, height: 3000 });
    const hole = svgEl("circle", { cx: 0, cy: -2000, r: 0, fill: "url(#veil-hole)" });
    veilMask.append(svgEl("rect", { x: -1500, y: -1500, width: 3000, height: 3000, fill: "#fff" }), hole);
    const veil = svgEl("g", { class: "ox-veil", opacity: 0.8 }); // a ghost of the ox shows through
    near.g.append(veilMask, veil);
    sc.mist(veil, 215, -70, 420, 200, 1, 10);
    sc.mist(veil, 260, -110, 300, 150, 0.95, 14);
    sc.mist(veil, 160, -40, 300, 120, 0.9, 12);
    sc.refs.veil = veil;
    sc.refs.veilHole = hole;
    tree(sc, fig, "tree", { x: 120, s: 1.35, kind: "pine" });
    const bird = fig.child("oriole", { x: 120 + 60 * 1.35, y: -92 * 1.35 - 8 });
    bird.dot(0, 0, 5);
    bird.stroke([[3, -2], [12, -4]], { w: 2, taperIn: 0.1 });
    bird.stroke([[-3, 1], [-12, 5]], { w: 3, taperOut: 0.8 });
    boy(fig, "boy", { x: -150, s: 1.05 });
    grass(sc, fore, -40, 5);
    sc.mist(fore, 300, -60, 500, 80, 0.55, 25);
  },

  4(sc) { // Catching: rope taut, the ox braced and pulling away
    const far = sc.layer("far", 0.5), mid = sc.layer("mid", 0.25);
    const fig = sc.layer("figures", 0), fore = sc.layer("fore", -0.2);
    mountains(sc, far, { x0: -700, x1: 720, base: -30, peaks: [[-380, 300, 140], [300, 470, 230], [330, 470, 230]], wash: "url(#wash-far)", tone: 0.35, w: 3 });
    sc.mist(far, 330, -470, 700, 140, 0.95, 50); // clouds around the high plateau
    sc.mist(far, -200, -160, 1100, 140, 0.8, 40);
    mountains(sc, mid, { x0: -600, x1: 600, base: -10, peaks: [[-300, 180, 120], [420, 160, 110]], tone: 0.5, w: 4, cun: true });
    // The rope is a live line: interactions.js re-shapes it between the
    // boy's hand and the ox's nose every frame (slack or taut).
    const rope = fig.line([[-22, -62], [36, -56], [92, -40]], { w: 2.6, tone: 0.9 });
    const lean = fig.child("boy-lean"); // rotated by the interaction to lean back harder
    const b = boy(lean, "boy", { x: -50, s: 1.1, pose: "pull", tilt: -14 });
    const drift = fig.child("ox-drift"); // moved by the interaction as the ox wanders off
    const o = ox(drift, "ox", { x: 200, s: 1.1, flip: true, tilt: 5, pose: "strain" });
    sc.refs.rope = rope;
    sc.refs.boyLean = lean.g;
    sc.refs.oxDrift = drift.g;
    sc.refs.hand = b.marker(26, -55);
    sc.refs.nose = o.marker(97, -18);
    for (const x of [150, 175, 255]) fore.stroke([[x, -2], [x + 22, -10], [x + 40, -6]], { w: 2.2, tone: 0.45, weight: 0.3 });
    grass(sc, fore, -200, 4);
  },

  5(sc) { // Taming: walking calmly together, rope slack, mist thinning
    const far = sc.layer("far", 0.5), mid = sc.layer("mid", 0.25);
    const fig = sc.layer("figures", 0), fore = sc.layer("fore", -0.2);
    mountains(sc, far, { x0: -700, x1: 700, base: -30, peaks: [[-360, 300, 200], [200, 340, 220]], wash: "url(#wash-far)", tone: 0.3, w: 3 });
    sc.mist(far, 0, -110, 1300, 90, 0.55, 40);
    mountains(sc, mid, { x0: -600, x1: 600, base: -10, peaks: [[-420, 120, 160], [360, 140, 170]], tone: 0.45, w: 3.5 });
    tree(sc, mid, "tree", { x: 430, y: -10, s: 0.8, kind: "willow" });
    ox(fig, "ox", { x: -110, s: 1.05, pose: "walk" });
    boy(fig, "boy", { x: 85, s: 1.08, pose: "walk" });
    const rope = fig.child("rope");
    rope.stroke([[69, -48], [34, -20], [-6, -44]], { w: 2.3, taperIn: 0.02, taperOut: 0.02, tone: 0.85 });
    grass(sc, fore, -300, 5);
    grass(sc, fore, 260, 4);
  },

  6(sc) { // Riding home, flute, open sky
    const far = sc.layer("far", 0.5), mid = sc.layer("mid", 0.25);
    const fig = sc.layer("figures", 0), fore = sc.layer("fore", -0.2);
    birds(far, [[-260, -470, 1.2], [-220, -500, 1], [-180, -455, 0.9]]);
    mountains(sc, far, { x0: -720, x1: 720, base: -20, peaks: [[-450, 150, 200], [100, 120, 220], [520, 170, 180]], wash: "url(#wash-far)", tone: 0.3, w: 2.5 });
    mountains(sc, mid, { x0: -600, x1: 600, base: -6, peaks: [[-300, 50, 200], [320, 60, 200]], tone: 0.4, w: 3 });
    const o = ox(fig, "ox", { x: 0, s: 1.15, pose: "walk" });
    boy(o, "boy", { x: -6, y: -84, s: 0.95, pose: "ride" });
    grass(sc, fore, -260, 6, 30);
    grass(sc, fore, 230, 5, 28);
    sc.mist(far, 300, -260, 600, 70, 0.4, 60);
  },

  7(sc) { // Ox forgotten, self remains: hut, full moon, stillness
    const far = sc.layer("far", 0.5), mid = sc.layer("mid", 0.25);
    const fig = sc.layer("figures", 0), fore = sc.layer("fore", -0.2);
    moon(sc, far, -170, -390, 58);
    mountains(sc, far, { x0: -720, x1: 720, base: -30, peaks: [[-500, 240, 180], [380, 300, 200]], wash: "url(#wash-far)", tone: 0.28, w: 2.5 });
    sc.mist(far, 0, -120, 1400, 140, 0.8, 25);
    tree(sc, mid, "pine", { x: 330, y: -6, s: 1.1, kind: "pine" });
    hut(fig, "hut", { x: 150, s: 1.15 });
    const tools = fig.child("whip-and-rope", { x: 232 });
    tools.stroke([[0, 0], [10, -70]], { w: 2.5, taperIn: 0.05, taperOut: 0.3 });
    tools.stroke([[-8, -10], [6, -22], [14, -8], [0, 0], [-8, -10]], { w: 2, tone: 0.7 });
    boy(fig, "boy", { x: -40, s: 1.05, pose: "sit", flip: true });
    sc.mist(fore, 0, -10, 1300, 60, 0.6, 20);
  },

  8() {
    // Both forgotten: nothing is drawn here. The camera pulls back instead, and
    // the empty middle of the great circle is the picture (see journey.js).
  },

  9(sc) { // Returning to the source: river, blossoming tree, just as it is
    sc.mode = "fade"; // no brush tricks here: the scene simply appears
    const far = sc.layer("far", 0.5), mid = sc.layer("mid", 0.25);
    const fig = sc.layer("figures", 0), fore = sc.layer("fore", -0.2);
    mountains(sc, far, { x0: -720, x1: 720, base: -50, peaks: [[-300, 260, 220], [380, 220, 200]], wash: "url(#wash-far)", tone: 0.22, w: 2.5 });
    river(sc, mid, -620, 620, [-26, -46, -66, -84]);
    tree(sc, fig, "tree", { x: -70, s: 1.4, kind: "blossom" });
    rocks(fig, 220, 1);
    rocks(fig, 300, 0.6);
    river(sc, fore, -500, 500, [-6]);
  },

  10(sc) { // Entering the marketplace: wanderer, village, people turning to greet him
    const far = sc.layer("far", 0.5), mid = sc.layer("mid", 0.25), near = sc.layer("near", 0.08);
    const fig = sc.layer("figures", 0), fore = sc.layer("fore", -0.2);
    mountains(sc, far, { x0: -720, x1: 720, base: -30, peaks: [[-400, 260, 200], [300, 220, 200]], wash: "url(#wash-far)", tone: 0.3, w: 2.5 });
    tree(sc, mid, "tree", { x: -300, y: -6, s: 1.1, kind: "blossom" });
    house(near, "house-1", { x: 190, y: -4, s: 0.95 });
    house(near, "house-2", { x: 300, y: -10, s: 0.8 });
    house(near, "house-3", { x: 395, y: -4, s: 0.95 });
    // Villagers start facing their village (away). Each stands inside a
    // "turn" group that interactions.js flips to face the wanderer.
    const village = fig.child("villagers");
    sc.refs.villagers = [[110, 1], [245, 0.92], [340, 1.02]].map(([x, s], i) => {
      const turn = village.child(`turn-${i + 1}`, { x });
      villager(turn, `villager-${i + 1}`, { s });
      return { g: turn.g, x, dir: 1 };
    });
    const walk = fig.child("wanderer-walk"); // moved by the interaction as he walks into town
    wanderer(walk, "wanderer", { x: -90, s: 1.25 });
    sc.refs.wanderer = { g: walk.g, x0: -90 };
    grass(sc, fore, -180, 5);
    grass(sc, fore, 300, 4);
    birds(far, [[120, -420, 1], [160, -440, 0.8]]);
  },
};

/**
 * Build the scene for one stage.
 * @param {object} stage  stage object from content.js
 * @returns {Scene} with .root (an SVG <g>), setDraw(p), setParallax(d), tick(t)
 */
export function buildScene(stage) {
  const scene = new Scene(stage);
  (COMPOSE[stage.id] || (() => {}))(scene);
  return scene.finalize();
}
