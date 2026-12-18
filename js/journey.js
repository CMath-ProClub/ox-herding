/* ==========================================================================
   journey.js — the ensō path, the camera, and the scroll timeline.

   THE IDEA
   One big "world" (4000 × 4000 SVG units) holds the ensō and the ten scenes,
   which sit on the ensō, evenly spaced along its length. The screen is a
   camera zoomed in on that world. Scrolling moves the camera along the path,
   turning it so the path always runs left-to-right like a trail. The ensō
   draws itself just ahead of the camera, and each scene paints itself in
   brushstrokes as you approach. At the end the camera pulls back and the
   whole circle appears.

   THE TIMELINE (all in scroll pixels, rebuilt on resize)
   for each stage:  travel → pause → panel in → read (still) → panel out
   Stage 8:         the camera pulls back to show the whole circle so far, the
                    earlier pictures standing around its outside and the middle
                    empty; its panel is read beside it. Travelling on to Stage 9,
                    the camera dives back down onto the path.
   finale:          pull back to the whole circle → the closing stroke fills
                    the gap → the red signature seal → the circle moves aside
                    and the closing reflection appears.
   While a panel is up the camera does not move at all.
   ========================================================================== */

import { ui, finale } from "./content.js";
import { el, svgEl, stagePanel, textPanel } from "./render.js";
import { buildScene, buildDefs, USE_INK_FILTER } from "./scenes.js";
import { initInteraction } from "./interactions.js";
import { WORLD, buildEnsoGeometry, buildClosingStroke, buildLoneEnso, widthAt, angleOf, HEAD_END } from "./enso.js";

/* ---------- Pacing: tweak these (units are viewport heights) ---------- */
export const PACE = {
  approach: 0.9, // from the brush's first touch to Stage 1
  travel: 0.9, // between stages
  travelInto: { 9: 1.5 }, // longer journey: diving back down from the Stage 8 view
  pause: 0.4, // the finished picture stands alone before any words appear
  pauseAt: { 7: 0.6, 8: 1.5 }, // Stage 7 is quieter; Stage 8 pulls the camera back
  panelIn: 0.35,
  panelOut: 0.3,
  rest: 0.45, // still time with the panel fully up (plus however long the text needs)
  extraRest: { 7: 0.4, 8: 0.4 }, // Stages 7 and 8 linger
  finaleZoom: 1.7, // pulling back to the whole circle
  finaleClose: 1.1, // the last stroke closing the gap, then the seal
  finaleShift: 0.8, // the circle moves aside for the closing reflection
};

const FIRST_STAGE_AT = 0.045; // fraction of the ensō's length where Stage 1 sits
const STAGE_SPACING = 0.1; // fraction of the length between stages
const LEAD = 540; // the stroke draws this far (world units) ahead of the camera
const PULLBACK_STAGE = 8; // the camera pulls back to the whole circle here

const easeInOut = (t) => -(Math.cos(Math.PI * t) - 1) / 2; // sine.inOut
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const clamp01 = (v) => clamp(v, 0, 1);
const lerp = (a, b, t) => a + (b - a) * t;
const ramp = (s, a, b) => (b > a ? easeInOut(clamp01((s - a) / (b - a))) : s >= b ? 1 : 0);

export function initJourney({ stages, lenis, reducedMotion }) {
  const { gsap, ScrollTrigger } = window;
  const journey = document.getElementById("journey");
  const readAsText = document.getElementById("read-as-text");

  /* ---------- Build the camera, the world, the ensō ---------- */
  const camera = el("div", "camera");
  const svg = svgEl("svg", { class: "camera__svg", role: "group", "aria-label": ui.siteTitle });
  const world = svgEl("g", { class: "world" });
  const geo = buildEnsoGeometry();

  const centerline = svgEl("path", { d: geo.centerD }); // measured, never drawn
  const pathG = svgEl("g", { class: "path" }); // the ensō and everything drawn on it
  // The stroke is drawn in two pieces. Only the opening one, with its dry-brush
  // streaks, needs a mask: masks are slow, especially on phones.
  const INK = "#2b2b2a";
  const ensoMask = svgEl("mask", { id: "enso-dry", maskUnits: "userSpaceOnUse", ...geo.headBox });
  ensoMask.appendChild(svgEl("rect", { ...geo.headBox, fill: "#fff" }));
  const ensoHead = svgEl("path", { class: "enso", fill: INK, mask: "url(#enso-dry)" });
  const ensoBody = svgEl("path", { class: "enso", fill: INK });

  // Stage 1's faint, broken start. It lives inside a mask on the
  // stroke's first stretch (black there = less ink), so it thins the ink itself and never
  // paints anything outside the stroke: a smooth fade from faint to full
  // ink, plus tapered dry-brush streaks where the paper shows through.
  const dryG = svgEl("g", { class: "enso-dry" });
  const dv = geo.dry.veil;
  const veilGrad = svgEl("linearGradient", { id: "dry-veil", gradientUnits: "userSpaceOnUse", x1: dv.x1, y1: dv.y1, x2: dv.x2, y2: dv.y2 });
  for (const [offset, op] of [[0, 0.82], [0.12, 0.7], [0.45, 0.38], [0.8, 0.1], [1, 0]]) {
    veilGrad.appendChild(svgEl("stop", { offset, "stop-color": "#000", "stop-opacity": op }));
  }
  const defs = svgEl("defs");
  defs.appendChild(veilGrad);
  dryG.append(defs, svgEl("path", { d: dv.d, fill: "none", stroke: "url(#dry-veil)", "stroke-width": geo.dry.width, "stroke-linecap": "round" }));
  for (const s of geo.dry.streaks) {
    dryG.appendChild(svgEl("path", { d: s.d, fill: "#000", "fill-opacity": s.opacity }));
  }
  ensoMask.appendChild(dryG);

  // Finale: the last stroke that closes the circle's gap
  const closing = buildClosingStroke();
  const closeMask = svgEl("mask", { id: "close-reveal", maskUnits: "userSpaceOnUse", x: 0, y: 0, width: WORLD.size, height: WORLD.size });
  const closeLine = svgEl("path", {
    d: closing.centerD, fill: "none", stroke: "#fff", "stroke-width": 90,
    pathLength: 1, "stroke-dasharray": "1 1", "stroke-dashoffset": 1,
  });
  closeMask.appendChild(closeLine);
  const closeStroke = svgEl("path", { d: closing.outlineD, fill: INK, mask: "url(#close-reveal)" });

  pathG.append(ensoMask, ensoBody, ensoHead, closeMask, closeStroke);
  const scenesG = svgEl("g", { class: "scenes" });
  const sealsG = svgEl("g", { class: "finale-seals", opacity: 0 });
  world.append(pathG, scenesG, sealsG);
  svg.append(buildDefs(), world);

  // the small ensō drawn inside the finale's signature seal
  const lone = buildLoneEnso();

  const panelLayer = el("div", "panel-layer");

  // Small overlay for interactions: a one-line hint and a row of controls
  // (breathing guide, sound). Interactions fill these in via ctx.
  const overlay = el("div", "stage-ui");
  const hintEl = el("p", "stage-ui__hint");
  hintEl.setAttribute("aria-live", "polite");
  const controlsEl = el("div", "stage-ui__controls");
  overlay.append(hintEl, controlsEl);

  // Reduced motion: a sheet of paper that briefly covers the scene while the
  // camera jumps from one stage to the next (a crossfade instead of travel).
  const fadeSheet = el("div", "fade-sheet");

  camera.append(svg, fadeSheet, panelLayer, overlay);
  journey.appendChild(camera);

  const ctx = {
    gsap,
    reducedMotion,
    camera,
    svg,
    controls: controlsEl,
    hint(text) {
      if (text) hintEl.textContent = text;
      hintEl.classList.toggle("is-visible", !!text);
    },
  };

  const L = centerline.getTotalLength();
  const pointAt = (len) => centerline.getPointAtLength(clamp(len, 0, L));

  /* ---------- Place the ten stages on the ensō ---------- */
  const spacing = L * STAGE_SPACING;
  const items = stages.map((stage, i) => {
    const len = L * (FIRST_STAGE_AT + i * STAGE_SPACING);
    const p = pointAt(len);
    const deg = angleOf(p.x, p.y);
    const out = widthAt(len / L) / 2 - 4; // stand on the outer edge of the stroke
    const x = p.x + Math.cos((deg * Math.PI) / 180) * out;
    const y = p.y + Math.sin((deg * Math.PI) / 180) * out;

    const scene = buildScene(stage);
    const anchor = svgEl("g", { class: "anchor", transform: `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(deg + 90).toFixed(2)})` });
    scene.root.setAttribute("role", "img");
    scene.root.setAttribute("aria-label", stage.imageAlt);
    anchor.appendChild(scene.root);
    scenesG.appendChild(anchor);
    const interaction = initInteraction(stage, scene, ctx);

    const panel = stagePanel(stage);
    panel.style.visibility = "hidden";
    panelLayer.appendChild(panel);

    // Finale: a red seal with the stage number, just inside the circle
    const sx = WORLD.cx + Math.cos((deg * Math.PI) / 180) * (WORLD.r - 210);
    const sy = WORLD.cy + Math.sin((deg * Math.PI) / 180) * (WORLD.r - 210);
    sealsG.appendChild(sealMark(sx, sy, 92, String(stage.id)));

    return { stage, len, scene, panel, interaction, visible: true, lastFade: -1 };
  });

  // Finale: the artist's signature seal (a small paper-white ensō on red)
  const signature = sealMark(0, 0, 190, null);
  const sigInner = svgEl("path", { d: lone, fill: "#f3ede1", transform: "scale(0.62)", opacity: 0.92 });
  signature.appendChild(sigInner);
  // stamped in the empty middle of the finished circle
  const sigPos = { x: WORLD.cx, y: WORLD.cy };
  const sigWrap = svgEl("g", { class: "signature", opacity: 0 });
  sigWrap.appendChild(signature);
  world.appendChild(sigWrap);

  // Finale: the closing reflection, read beside the finished circle
  const finalePanel = textPanel("finale-panel", finale.heading, finale.reflection);
  finalePanel.classList.add("panel--finale");
  finalePanel.style.visibility = "hidden";
  panelLayer.appendChild(finalePanel);

  /* A red seal square (SVG), optionally with a number. */
  function sealMark(x, y, size, label) {
    const g = svgEl("g", { transform: `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(-3)` });
    const h = size / 2;
    g.append(
      svgEl("rect", { x: -h, y: -h, width: size, height: size, rx: size * 0.08, fill: "#b23a2b", filter: "url(#seal-rough)" }),
      svgEl("rect", { x: -h * 0.8, y: -h * 0.8, width: size * 0.8, height: size * 0.8, rx: size * 0.03, fill: "none", stroke: "#f3ede1", "stroke-opacity": 0.55, "stroke-width": size * 0.03 })
    );
    if (label) {
      const t = svgEl("text", {
        x: 0, y: size * 0.03, "text-anchor": "middle", "dominant-baseline": "central",
        fill: "#f3ede1", "font-family": "'Shippori Mincho', serif", "font-weight": 700, "font-size": size * 0.52,
      });
      t.textContent = label;
      g.appendChild(t);
    }
    return g;
  }

  /* ---------- Progress dots ---------- */
  const nav = el("nav", "progress");
  nav.setAttribute("aria-label", ui.progressNavLabel);
  const list = el("ol");
  const dots = items.map((it, i) => {
    const li = el("li");
    const btn = el("button", "progress__dot");
    btn.type = "button";
    btn.setAttribute("aria-label", `${ui.goToStage} ${it.stage.id}: ${it.stage.title}`);
    btn.addEventListener("click", () => goToStage(i));
    const tip = el("span", "progress__tip", `${it.stage.id} · ${it.stage.title}`);
    tip.setAttribute("aria-hidden", "true"); // the button's own label already says this
    btn.appendChild(tip);
    li.appendChild(btn);
    list.appendChild(li);
    return btn;
  });
  nav.appendChild(list);
  document.body.appendChild(nav);

  /* ---------- Layout: screen geometry + the scroll timeline ---------- */
  let T = null; // the current timeline

  function panelTiming(panel, s, vh, mobile, restExtra, panelLeft, panelWidth) {
    panel.style.left = `${panelLeft}px`;
    panel.style.width = `${panelWidth}px`;
    const h = panel.offsetHeight;
    const margin = vh * 0.08;
    // phones: the panel sits under the scene, then scrolls up over it as you read
    const restTop = mobile ? vh * 0.5 : Math.max(margin, (vh - h) / 2);
    const overflow = Math.max(0, restTop + h - (vh - margin));
    const restPad = (PACE.rest + restExtra) * vh;
    const inStart = s;
    const readStart = inStart + PACE.panelIn * vh;
    const readEnd = readStart + restPad + overflow;
    const outEnd = readEnd + PACE.panelOut * vh;
    return { inStart, readStart, readEnd, outEnd, restTop, overflow, restPad };
  }

  function layout() {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const mobile = vw < 900;
    camera.style.height = `${vh}px`;

    let panelLeft, panelWidth, focus, zoom;
    if (mobile) {
      // scene in the top part of the screen, panel below; leave room for the dots
      panelLeft = 12;
      panelWidth = vw - panelLeft - 38;
      focus = { x: vw / 2, y: vh * 0.4 };
      zoom = clamp(Math.min(vw / 720, (vh * 0.36) / 560), 0.32, 0.8);
    } else {
      panelWidth = Math.min(540, Math.max(380, vw * 0.36));
      panelLeft = vw - panelWidth - Math.max(80, vw * 0.06);
      focus = { x: panelLeft * 0.45, y: vh * 0.7 };
      zoom = clamp(Math.min(panelLeft / 700, vh / 720), 0.5, 1.6);
    }
    const ringSize = 2 * (WORLD.r + 700); // the circle plus its vignettes
    const finaleScale = (Math.min(vw, vh) * 0.9) / ringSize;
    // where the circle rests while the closing reflection is read
    const aside = mobile
      ? { x: vw / 2, y: vh * 0.27, scale: (Math.min(vw, vh * 0.5) * 0.95) / ringSize }
      : { x: panelLeft * 0.5, y: vh / 2, scale: (Math.min(panelLeft * 0.92, vh * 0.9)) / ringSize };

    // where the scene sits on screen, for overlays like the breathing guide
    camera.style.setProperty("--scene-x", `${focus.x}px`);
    camera.style.setProperty("--scene-y", `${focus.y}px`);
    camera.style.setProperty("--scene-scale", zoom.toFixed(3));

    const keys = [];
    const segs = [];
    let s = 0;
    // z: 0 = following the path, 1 = pulled back to the whole circle (upright)
    // side: 1 = the circle sits beside the panel; full: how much of the
    // ensō is drawn beyond the camera (1 = the whole circle, finale only)
    keys.push({ at: 0, len: 0, scale: zoom * 0.9, z: 0, side: 0, full: 0 });

    items.forEach((it, i) => {
      const id = it.stage.id;
      const travelStart = s;
      s += (i === 0 ? PACE.approach : PACE.travelInto[id] || PACE.travel) * vh;
      keys.push({ at: s, len: it.len, scale: zoom, z: 0, side: 0, full: 0 });
      const arrive = s;
      s += (PACE.pauseAt[id] ?? PACE.pause) * vh;
      // Stage 8: pull back to the whole circle so far, beside the panel
      const pulled = id === PULLBACK_STAGE;
      const hold = pulled
        ? { len: it.len, scale: aside.scale, z: 1, side: 1, full: 0 }
        : { len: it.len, scale: zoom, z: 0, side: 0, full: 0 };
      if (pulled) keys.push({ at: s, ...hold });

      const g = panelTiming(it.panel, s, vh, mobile, PACE.extraRest[id] || 0, panelLeft, panelWidth);
      s = g.outEnd;
      keys.push({ at: s, ...hold });

      const tr = arrive - travelStart;
      segs.push({
        ...g, travelStart, arrive,
        drawStart: travelStart + tr * (i === 0 ? 0.1 : id === 9 ? 0.45 : 0.3),
        // painted by the time the camera stops, so the pause shows the whole picture
        drawEnd: id === 9 ? arrive + PACE.pause * vh : arrive,
      });
    });

    // Finale
    const finaleStart = s;
    const last = items[items.length - 1].len;
    s += PACE.finaleZoom * vh;
    keys.push({ at: s, len: last, scale: finaleScale, z: 1, side: 0, full: 1 });
    const close0 = s - vh * 0.15;
    s += PACE.finaleClose * vh;
    const close1 = s - vh * 0.45;
    const sig0 = close1 - vh * 0.05, sig1 = close1 + vh * 0.35;
    keys.push({ at: s, len: last, scale: finaleScale, z: 1, side: 0, full: 1 });
    s += PACE.finaleShift * vh;
    keys.push({ at: s, len: last, scale: aside.scale, z: 1, side: 1, full: 1 });
    const fin = panelTiming(finalePanel, s - vh * 0.35, vh, mobile, 0.4, panelLeft, panelWidth);
    s = fin.readEnd;
    keys.push({ at: s, len: last, scale: aside.scale, z: 1, side: 1, full: 1 });
    fin.outEnd = Infinity; // the reflection stays; the page then scrolls on

    T = { vw, vh, mobile, focus, aside, keys, segs, fin, close0, close1, sig0, sig1, total: s, finaleStart };
    journey.style.height = `${s + vh}px`;
    updateInkFilter();
  }

  /* ---------- Camera state at a scroll position ----------
     Normally the camera glides between keyframes. With reduced motion it
     stays put, then jumps halfway through while the paper sheet covers it. */
  function cameraAt(s) {
    const { keys } = T;
    const pick = (k, fade = 0) => ({ len: k.len, scale: k.scale, z: k.z, side: k.side, full: k.full, fade });
    if (s <= keys[0].at) return pick(keys[0]);
    for (let k = 0; k < keys.length - 1; k++) {
      const a = keys[k], b = keys[k + 1];
      if (s <= b.at) {
        const raw = b.at > a.at ? (s - a.at) / (b.at - a.at) : 1;
        if (reducedMotion) {
          const moves = a.len !== b.len || a.scale !== b.scale || a.z !== b.z || a.side !== b.side || a.full !== b.full;
          if (!moves) return pick(a);
          const fade = clamp01((0.5 - Math.abs(raw - 0.5)) / 0.32);
          return pick(raw < 0.5 ? a : b, fade);
        }
        const t = easeInOut(raw);
        return {
          len: lerp(a.len, b.len, t), scale: lerp(a.scale, b.scale, t), z: lerp(a.z, b.z, t),
          side: lerp(a.side, b.side, t), full: lerp(a.full, b.full, t), fade: 0,
        };
      }
    }
    return pick(keys[keys.length - 1]);
  }

  /* ---------- Performance: the ink-edge texture filter ----------
     It's skipped on phones, and switched off automatically if this computer
     can't keep scrolling smooth with it on. */
  let lowPower = false;
  let filterOn = null;
  function updateInkFilter() {
    const want = USE_INK_FILTER && !lowPower && !(T && T.mobile);
    if (want === filterOn) return;
    filterOn = want;
    for (const it of items) {
      if (want) it.scene.inkRoot.setAttribute("filter", "url(#ink-edge)");
      else it.scene.inkRoot.removeAttribute("filter");
    }
  }
  let slowFrames = 0, sampled = 0, lastRender = 0;
  function watchFrameRate(time, deltaTime) {
    if (lowPower || performance.now() - lastRender > 120) return; // only judge while scrolling
    sampled++;
    if (deltaTime > 28) slowFrames++; // slower than ~36 fps
    if (sampled >= 45) {
      if (slowFrames > 15) {
        lowPower = true;
        updateInkFilter();
        gsap.ticker.remove(watchFrameRate);
      }
      sampled = slowFrames = 0;
    }
  }

  /* ---------- Panels: rise in, hold (scrolling long text), fade out ---------- */
  function placePanel(panel, g, s) {
    if (s < g.inStart || s > g.outEnd) {
      if (panel.style.visibility !== "hidden") panel.style.visibility = "hidden";
      return;
    }
    let y, o;
    const rise = reducedMotion ? 0 : 40; // reduced motion: fade only, no drift
    if (s < g.readStart) {
      const t = easeInOut((s - g.inStart) / (g.readStart - g.inStart));
      o = t;
      y = g.restTop + rise * (1 - t);
    } else if (s <= g.readEnd || g.outEnd === Infinity) {
      o = 1;
      y = g.restTop - clamp(s - g.readStart - g.restPad / 2, 0, g.overflow);
    } else {
      const t = easeInOut((s - g.readEnd) / (g.outEnd - g.readEnd));
      o = 1 - t;
      y = g.restTop - g.overflow - rise * t;
    }
    panel.style.visibility = "visible";
    panel.style.opacity = o.toFixed(3);
    panel.classList.toggle("is-up", o > 0.92);
    panel.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0)`;
  }

  /* ---------- Pulled back (Stage 8 and the finale) ----------
     Z = how far the camera has pulled back to the whole circle (0…1). As the
     circle comes into view, each scene's distant mountains and mist wash
     away, leaving small ink vignettes (figures, trees, the hut) standing
     around its outside. FULL = how complete the circle is (finale only): the
     faint dry-brush start fills in with ink. */
  const PULLBACK_FADES = new Set(["far"]);
  let lastZ = -1, lastFull = -1;
  function applyPullback(Z, FULL) {
    if (Math.abs(Z - lastZ) < 0.0005 && Math.abs(FULL - lastFull) < 0.0005) return;
    lastZ = Z;
    lastFull = FULL;
    for (const it of items) {
      for (const layer of it.scene.layers) {
        if (PULLBACK_FADES.has(layer.name)) layer.g.style.opacity = Z > 0 ? (1 - Z).toFixed(3) : "";
      }
      for (const m of it.scene.mists) m.el.style.opacity = Z > 0 ? (1 - Z).toFixed(3) : "";
    }
    dryG.style.opacity = FULL > 0 ? (1 - FULL).toFixed(3) : "";
  }

  /* Masks are slow to draw, so they are only attached while they do something. */
  function setMask(node, id, on) {
    if (on === node.hasAttribute("mask")) return;
    if (on) node.setAttribute("mask", `url(#${id})`);
    else node.removeAttribute("mask");
  }

  /* Draw the ensō from `from` to `to` (lengths along it), skipping what the
     camera can't see. */
  let lastEnso = "";
  function drawEnso(from, to, full) {
    const key = `${Math.round(from / 40)} ${to.toFixed(1)}`;
    if (key !== lastEnso) {
      lastEnso = key;
      const headShown = from < HEAD_END * L;
      ensoHead.style.display = headShown ? "" : "none";
      if (headShown) ensoHead.setAttribute("d", geo.section(0, Math.min(to / L, HEAD_END)));
      ensoBody.setAttribute("d", geo.section(Math.max(from / L, HEAD_END - 0.002), to / L));
    }
    setMask(ensoHead, "enso-dry", full < 1); // the finished circle has no dry start
  }

  /* ---------- Render one frame for scroll position s ---------- */
  let current = -1;

  function render(s) {
    if (!T) return;
    lastRender = performance.now();
    const { vw, vh, focus, aside, segs } = T;
    const cam = cameraAt(s);
    const z = cam.z;
    if (reducedMotion) fadeSheet.style.opacity = cam.fade.toFixed(3);

    // camera
    const p = pointAt(cam.len);
    const follow = -90 - angleOf(p.x, p.y); // turned so the path runs left to right
    const upright = Math.round(follow / 360) * 360; // unwound to upright, the short way
    const theta = lerp(follow, upright, z);
    const px = lerp(p.x, WORLD.cx, z);
    const py = lerp(p.y, WORLD.cy, z);
    const fx = lerp(lerp(focus.x, vw / 2, z), aside.x, cam.side);
    const fy = lerp(lerp(focus.y, vh / 2, z), aside.y, cam.side);
    world.setAttribute(
      "transform",
      `translate(${fx.toFixed(1)} ${fy.toFixed(1)}) rotate(${theta.toFixed(3)}) scale(${cam.scale.toFixed(4)}) translate(${(-px).toFixed(1)} ${(-py).toFixed(1)})`
    );

    // the ensō draws itself just ahead of the camera, then completes in the finale
    const drawn = clamp(cam.len + LEAD + cam.full * L, 0, L);
    // how far back along the stroke the screen can see, with some to spare
    const reach = (Math.hypot(Math.max(focus.x, vw - focus.x), Math.max(focus.y, vh - focus.y)) / cam.scale) * 1.25 + 100;
    drawEnso(z > 0.001 ? 0 : cam.len - reach, drawn, cam.full);

    // scenes: cull far ones, paint nearby ones, parallax
    items.forEach((it, i) => {
      const d = cam.len - it.len;
      const visible = z > 0.001 || Math.abs(d) < spacing * 1.3;
      if (visible !== it.visible) {
        it.visible = visible;
        it.scene.root.style.display = visible ? "" : "none";
      }
      if (!visible) return;
      const seg = segs[i];
      if (reducedMotion) {
        // no painting-on or parallax: each scene simply appears in the crossfade
        it.scene.setDraw(s >= seg.travelStart ? 1 : 0);
        return;
      }
      it.scene.setDraw((s - seg.drawStart) / (seg.drawEnd - seg.drawStart));
      // phones get gentler parallax (fewer, smaller layer shifts)
      it.scene.setParallax(d * (1 - z) * (T.mobile ? 0.5 : 1));
    });

    // Stage 8 and the finale: pulled back, the scenery thins to vignettes
    applyPullback(easeInOut(clamp01((z - 0.15) / 0.6)), cam.full);

    // finale: vignette seals, the closing stroke, the signature seal
    sealsG.setAttribute("opacity", clamp01((cam.full - 0.65) / 0.35).toFixed(3));
    const closed = ramp(s, T.close0, T.close1);
    closeLine.setAttribute("stroke-dashoffset", (1 - closed).toFixed(4));
    closeStroke.style.display = closed > 0 ? "" : "none";
    setMask(closeStroke, "close-reveal", closed < 1);
    const sig = clamp01((s - T.sig0) / (T.sig1 - T.sig0));
    sigWrap.setAttribute("opacity", Math.min(1, sig * 2.5).toFixed(3));
    const stamp = reducedMotion ? 1 : 1 + 0.45 * Math.pow(1 - sig, 3); // pressed down onto the paper
    signature.setAttribute("transform", `translate(${sigPos.x} ${sigPos.y}) rotate(-4) scale(${stamp.toFixed(3)})`);

    // panels
    items.forEach((it, i) => placePanel(it.panel, segs[i], s));
    placePanel(finalePanel, T.fin, s);

    // phones: "Read as text" steps aside whenever a panel could slide under it
    const reading = s >= T.fin.inStart || segs.some((g) => s >= g.inStart && s <= g.outEnd);
    readAsText.classList.toggle("is-floating", s > 0 && !reading);

    // progress dots + which stage's interaction is live
    let active = -1;
    if (s < T.finaleStart) {
      segs.forEach((g, i) => {
        if (s >= g.arrive - (g.arrive - g.travelStart) * 0.5) active = i;
      });
    }
    if (active !== current) {
      if (current >= 0) items[current].interaction.deactivate();
      if (active >= 0) items[active].interaction.activate();
      current = active;
      dots.forEach((d, i) => {
        d.classList.toggle("is-active", i === active);
        d.classList.toggle("is-seen", active === -1 ? s >= T.finaleStart : i < active);
        if (i === active) d.setAttribute("aria-current", "step");
        else d.removeAttribute("aria-current");
      });
    }
    // tell the active stage's interaction how far through its stay we are (0…1)
    if (current >= 0 && items[current].interaction.progress) {
      const g = segs[current];
      items[current].interaction.progress(clamp01((s - g.inStart) / (g.outEnd - g.inStart)));
    }
    nav.classList.toggle("is-visible", s > 0 && s < T.finaleStart + PACE.finaleZoom * vh * 0.5);
  }

  /* ---------- Scroll wiring ---------- */
  layout();
  let trigger = null;
  const journeyStart = () => (trigger ? trigger.start : journey.offsetTop);
  const progressPx = () => clamp(window.scrollY - journeyStart(), 0, T.total);

  if (gsap && ScrollTrigger) {
    trigger = ScrollTrigger.create({
      trigger: journey,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => render(self.scroll() - self.start),
      onRefresh: (self) => render(clamp(self.scroll() - self.start, 0, T.total)),
    });
    // mist drifts slowly even while you are reading
    if (!reducedMotion) {
      // (it moves about 2px a second, so 12 steps a second look the same as 60
      // and save repainting the whole scene in between)
      let lastDrift = 0;
      gsap.ticker.add((time) => {
        if (time - lastDrift < 1 / 12 || current === -1 && progressPx() === 0) return;
        lastDrift = time;
        items.forEach((it) => it.visible && it.scene.tick(time));
      });
    }
    gsap.ticker.add(watchFrameRate);
  } else {
    // the animation libraries didn't load: follow the browser's own scrolling
    window.addEventListener("scroll", () => render(progressPx()), { passive: true });
  }
  render(0);

  // Relayout when the window size changes (ignore small height-only changes from
  // mobile toolbars sliding, which would otherwise make the page jump).
  let lastW = window.innerWidth, lastH = window.innerHeight, resizeTimer;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      const w = window.innerWidth, h = window.innerHeight;
      if (w === lastW && Math.abs(h - lastH) < 150) return;
      lastW = w; lastH = h;
      relayout();
    }, 200);
  });
  // Web fonts change panel heights once they load.
  if (document.fonts) document.fonts.ready.then(relayout);

  // Rebuild the timeline, keeping the reader at the same point in the journey.
  function relayout() {
    const start = journeyStart();
    const inJourney = window.scrollY > start && window.scrollY < start + T.total;
    const frac = progressPx() / T.total;
    layout();
    if (ScrollTrigger) ScrollTrigger.refresh();
    if (lenis) lenis.resize();
    if (inJourney) {
      const y = journeyStart() + frac * T.total;
      if (lenis) lenis.scrollTo(y, { immediate: true });
      else window.scrollTo(0, y);
    }
    if (current >= 0) items[current].interaction.deactivate();
    current = -1; // forces dots + interaction to refresh on the next render
    lastZ = lastFull = -1;
    render(progressPx());
  }

  /* ---------- Navigation: dots and keyboard ---------- */
  function scrollToY(y) {
    if (lenis) {
      lenis.resize(); // make sure Lenis knows the page's current height
      lenis.scrollTo(y, { duration: 2.4, easing: easeInOut });
    }
    else window.scrollTo({ top: y, behavior: reducedMotion ? "auto" : "smooth" });
  }

  function goToStage(i) {
    scrollToY(journeyStart() + T.segs[clamp(i, 0, items.length - 1)].readStart + 2);
  }

  // ← → and Page Up / Page Down step between stages (then the finale).
  // ↑ ↓ still scroll normally, so long panels can be read line by line.
  window.addEventListener("keydown", (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.target.closest && e.target.closest("input, textarea, select, [contenteditable]")) return;
    const forward = e.key === "ArrowRight" || e.key === "PageDown";
    const back = e.key === "ArrowLeft" || e.key === "PageUp";
    if (!forward && !back) return;

    const s = progressPx();
    const start = journeyStart();
    if (window.scrollY > start + T.total + 4) return; // past the journey: normal page keys

    const targets = [...T.segs.map((g) => g.readStart + 2), T.fin.readStart + 2];
    let t;
    if (forward) t = targets.find((x) => x > s + 10);
    else t = targets.filter((x) => x < s - 10).pop();
    if (t === undefined) {
      if (forward) scrollToY(start + T.total + window.innerHeight); // on to the sources
      else scrollToY(0); // back to the intro
    } else {
      scrollToY(start + t);
    }
    e.preventDefault();
  });

  // Tabbing to a citation further down a long panel scrolls it into view.
  panelLayer.addEventListener("focusin", (e) => {
    if (!e.target.matches(":focus-visible")) return; // a mouse click needs no help
    const box = e.target.getBoundingClientRect();
    const margin = window.innerHeight * 0.15;
    const below = box.bottom - (window.innerHeight - margin);
    const above = box.top - margin;
    if (below > 0) scrollToY(window.scrollY + below);
    else if (above < 0) scrollToY(window.scrollY + above);
  });

  // A citation jumps straight to its source, and the Back button returns here.
  // Any smooth scroll still running would drag the page away from the jump.
  document.addEventListener("click", (e) => {
    if (lenis && e.target.closest('a[href^="#"]')) lenis.scrollTo(window.scrollY, { immediate: true, force: true });
  });
}
