/* ==========================================================================
   interactions.js — the one small interaction per stage.

   THE PATTERN (every stage follows it)
   Each entry in INTERACTIONS is a function (scene, ctx) → handle, where the
   handle has activate() and deactivate(), and optionally progress(p).
   - journey.js calls activate() when the reader arrives at that stage and
     deactivate() when they leave, so only one stage listens at a time.
   - progress(p) receives 0…1 for how far the reader is through the stage.
   - Scene parts an interaction needs are named in scenes.js on scene.refs.
   - Per-frame work goes in gsap.ticker callbacks added on activate and
     removed on deactivate, so nothing runs for stages you can't see.

   ctx (from journey.js): { gsap, reducedMotion, camera, svg, controls, hint(text) }

   1  mist thickens with fast cursor movement, clears when still
   2  hoofprints bloom like ink on wet paper (hover / tap)
   3  mist parts around the cursor to half-reveal the ox
   4  press-and-hold draws the rope taut and brings the ox back
   5  optional breathing guide (off by default)
   6  optional soft flute tone (muted by default, visible toggle)
   7  none — stillness
   8  none — emptiness
   9  none — the scene fades in gently (see scene.mode in scenes.js)
   10 villagers turn toward the wanderer as he passes
   ========================================================================== */

import { ui } from "./content.js";
import { el, svgEl } from "./render.js";

/* Put a recording at this path (e.g. "assets/flute.mp3") to use it for Stage 6
   instead of the built-in synthesized flute tone. */
export const FLUTE_AUDIO = null;

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

/* Screen point → an SVG element's own coordinates. */
function toLocal(elm, x, y) {
  const m = elm.getScreenCTM();
  return m ? new DOMPoint(x, y).matrixTransform(m.inverse()) : null;
}

/* Where a marker circle sits, in another element's coordinates. */
function markerIn(marker, frame) {
  const m = frame.getScreenCTM().inverse().multiply(marker.getScreenCTM());
  return new DOMPoint(+marker.getAttribute("cx"), +marker.getAttribute("cy")).matrixTransform(m);
}

/* Clicks on the text panel, buttons and links never count as scene input. */
const isUiTarget = (e) => !!(e.target.closest && e.target.closest(".panel, button, a, .stage-ui"));

/* ---------- Stage 1: searching frantically only thickens the mist ----------
   Fast cursor movement (or fast scrolling on a touch screen) raises a band of
   extra mist over the boy. When the viewer goes still, it slowly clears. */
function seekingMist(scene, ctx) {
  const storm = scene.refs.stormMist;
  if (!storm) return null;

  const touch = window.matchMedia("(pointer: coarse)").matches;
  let speed = 0; // recent movement, decays every frame
  let level = 0; // how much storm mist is showing, 0…1
  let lastX = null, lastY = null, lastScroll = window.scrollY;

  const onMove = (e) => {
    if (lastX !== null) speed += Math.hypot(e.clientX - lastX, e.clientY - lastY);
    lastX = e.clientX;
    lastY = e.clientY;
  };

  const tick = () => {
    if (touch) {
      speed += Math.abs(window.scrollY - lastScroll) * 0.6;
      lastScroll = window.scrollY;
    }
    // Slow, calm movement does nothing; only hurried movement stirs the mist.
    const k = Math.min(4, ctx.gsap.ticker.deltaRatio());
    const target = clamp01((speed - 18) / 70);
    // Rises fairly quickly, settles slowly: stillness is rewarded gradually.
    level += (target - level) * Math.min(1, (target > level ? 0.06 : 0.012) * k);
    speed *= Math.pow(0.82, k);
    storm.setAttribute("opacity", level.toFixed(3));
  };

  return {
    activate() {
      lastX = lastY = null;
      lastScroll = window.scrollY;
      window.addEventListener("pointermove", onMove, { passive: true });
      ctx.gsap.ticker.add(tick);
    },
    deactivate() {
      window.removeEventListener("pointermove", onMove);
      ctx.gsap.ticker.remove(tick);
      ctx.gsap.to(storm, { attr: { opacity: 0 }, duration: 2.5, ease: "sine.inOut", overwrite: true });
      level = 0;
      speed = 0;
    },
  };
}

/* ---------- Stage 2: hoofprints bloom like ink dropped on wet paper ---------- */
function inkBloom(scene, ctx) {
  const prints = scene.refs.prints;
  const layer = scene.refs.bloomLayer;
  if (!prints || !layer) return null;
  const stains = [];

  const bloom = (hit) => {
    if (hit.dataset.busy) return;
    hit.dataset.busy = "1";
    setTimeout(() => delete hit.dataset.busy, 900);

    const c = svgEl("circle", { cx: hit.dataset.x, cy: hit.dataset.y, r: 3, fill: "url(#ink-bloom)", opacity: 0.95 });
    layer.insertBefore(c, layer.querySelector(".ink")); // spreads beneath the print itself
    ctx.gsap.to(c, { attr: { r: 42 + Math.random() * 18 }, duration: 2.8, ease: "power2.out" });
    ctx.gsap.to(c, { attr: { opacity: 0.4 }, duration: 4, ease: "sine.out" }); // leaves a soft stain

    stains.push(c);
    if (stains.length > 24) {
      const old = stains.shift();
      ctx.gsap.to(old, { attr: { opacity: 0 }, duration: 2, onComplete: () => old.remove() });
    }
  };

  const onEnter = (e) => { if (e.pointerType === "mouse") bloom(e.currentTarget); };
  const onDown = (e) => bloom(e.currentTarget);

  return {
    activate() {
      scene.root.classList.add("is-interactive");
      prints.forEach((h) => {
        h.addEventListener("pointerenter", onEnter);
        h.addEventListener("pointerdown", onDown);
      });
      ctx.hint(ui.hintPrints);
    },
    deactivate() {
      scene.root.classList.remove("is-interactive");
      prints.forEach((h) => {
        h.removeEventListener("pointerenter", onEnter);
        h.removeEventListener("pointerdown", onDown);
      });
      ctx.hint(null);
    },
  };
}

/* ---------- Stage 3: the mist parts only where you look ---------- */
function partingMist(scene, ctx) {
  const { veil, veilHole } = scene.refs;
  if (!veil || !veilHole) return null;

  let target = null; // where the pointer is, in the veil's coordinates
  const cur = { x: 215, y: -70 };
  let r = 0;

  const onMove = (e) => {
    if (isUiTarget(e)) { target = null; return; }
    target = toLocal(veil, e.clientX, e.clientY);
  };
  const onLeave = () => { target = null; };

  const tick = () => {
    const wantR = target ? 130 : 0;
    r += (wantR - r) * 0.06;
    if (target) {
      cur.x += (target.x - cur.x) * 0.12;
      cur.y += (target.y - cur.y) * 0.12;
    }
    veilHole.setAttribute("cx", cur.x.toFixed(1));
    veilHole.setAttribute("cy", cur.y.toFixed(1));
    veilHole.setAttribute("r", r.toFixed(1));
  };

  return {
    activate() {
      window.addEventListener("pointermove", onMove, { passive: true });
      window.addEventListener("pointerdown", onMove, { passive: true });
      document.documentElement.addEventListener("pointerleave", onLeave);
      ctx.gsap.ticker.add(tick);
      ctx.hint(ui.hintMist);
    },
    deactivate() {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      ctx.gsap.ticker.remove(tick);
      target = null;
      ctx.gsap.to(veilHole, { attr: { r: 0 }, duration: 1.5, ease: "sine.inOut" });
      ctx.hint(null);
    },
  };
}

/* ---------- Stage 4: the ox drifts off; press and hold to draw it back ---------- */
function ropeHold(scene, ctx) {
  const { rope, boyLean, oxDrift, hand, nose } = scene.refs;
  if (!rope) return null;
  const frame = rope.parentNode;

  let holding = false;
  let dx = 0; // how far the ox has wandered
  let tension = 0.3; // 0 slack … 1 taut
  let lean = 0; // extra backward lean of the boy, degrees
  let t = 0;

  const down = (e) => {
    if (isUiTarget(e)) return;
    holding = true;
  };
  const up = () => { holding = false; };

  const tick = () => {
    const k = Math.min(4, ctx.gsap.ticker.deltaRatio()); // 1 at 60fps; keeps speed steady on slow machines
    t += 0.016 * k;
    if (holding) {
      dx = Math.max(0, dx - 2.4 * k);
      tension += (1 - tension) * Math.min(1, 0.15 * k);
      lean += (-7 - lean) * Math.min(1, 0.1 * k);
    } else {
      dx = Math.min(170, dx + 0.45 * k);
      tension += (0.2 - tension) * Math.min(1, 0.04 * k);
      lean += (0 - lean) * Math.min(1, 0.05 * k);
    }
    oxDrift.setAttribute("transform", `translate(${dx.toFixed(1)} ${(Math.sin(t * 2) * 1.2).toFixed(1)})`);
    boyLean.setAttribute("transform", `rotate(${lean.toFixed(2)} -50 0)`);

    const H = markerIn(hand, frame);
    const N = markerIn(nose, frame);
    const dist = Math.hypot(N.x - H.x, N.y - H.y);
    const sag = (1 - tension) * (12 + dist * 0.22);
    const mx = (H.x + N.x) / 2;
    const my = (H.y + N.y) / 2 + sag;
    rope.setAttribute("d", `M${H.x.toFixed(1)} ${H.y.toFixed(1)}Q${mx.toFixed(1)} ${my.toFixed(1)} ${N.x.toFixed(1)} ${N.y.toFixed(1)}`);
  };

  return {
    activate() {
      ctx.svg.addEventListener("pointerdown", down);
      window.addEventListener("pointerup", up);
      window.addEventListener("pointercancel", up);
      ctx.gsap.ticker.add(tick);
      ctx.hint(ui.holdToPull);
    },
    deactivate() {
      ctx.svg.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      ctx.gsap.ticker.remove(tick);
      holding = false;
      ctx.hint(null);
    },
  };
}

/* ---------- Stage 5: an optional breathing guide (off by default) ---------- */
function breathingGuide(scene, ctx) {
  const { gsap } = ctx;
  const wrap = el("div", "breath");
  wrap.setAttribute("aria-hidden", "true");
  const ring = svgEl("svg", { class: "breath__ring", viewBox: "-60 -60 120 120" });
  ring.appendChild(svgEl("path", {
    d: "M-30 41 C-58 22 -55 -28 -18 -46 C18 -60 52 -36 52 -2 C52 30 28 50 -2 52 C-14 52 -24 48 -30 41",
    fill: "none", stroke: "#1a1a1a", "stroke-width": 5, "stroke-linecap": "round", opacity: 0.75,
  }));
  const label = el("p", "breath__label");
  wrap.append(ring, label);
  ctx.camera.appendChild(wrap);

  const button = el("button", "stage-ui__button", ui.breathingStart);
  button.type = "button";
  button.setAttribute("aria-pressed", "false");

  const say = (text) => () => {
    gsap.to(label, { opacity: 0, duration: 0.5, onComplete: () => {
      label.textContent = text;
      gsap.to(label, { opacity: 1, duration: 0.8 });
    } });
  };
  // in for 4 seconds, out for 6
  const tl = gsap.timeline({ repeat: -1, paused: true })
    .call(say(ui.breatheIn))
    .fromTo(ring, { scale: 0.55 }, { scale: 1, duration: 4, ease: "sine.inOut" })
    .call(say(ui.breatheOut))
    .to(ring, { scale: 0.55, duration: 6, ease: "sine.inOut" });

  let on = false;
  const set = (value) => {
    on = value;
    button.textContent = on ? ui.breathingStop : ui.breathingStart;
    button.setAttribute("aria-pressed", String(on));
    wrap.classList.toggle("is-on", on);
    if (on) tl.restart();
    else tl.pause();
  };
  button.addEventListener("click", () => set(!on));

  return {
    activate() { ctx.controls.appendChild(button); },
    deactivate() { set(false); button.remove(); },
  };
}

/* ---------- Stage 6: a soft flute, muted by default ---------- */

/* A gentle, synthesized bamboo-flute line on a pentatonic scale, so the site
   needs no audio file. Everything goes through one quiet master volume. */
class FluteTone {
  constructor() { this.ac = null; this.timer = null; }

  start() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    if (!this.ac) {
      this.ac = new AC();
      this.master = this.ac.createGain();
      this.master.gain.value = 0;
      // a little echo, like playing across an open valley
      const delay = this.ac.createDelay(1);
      delay.delayTime.value = 0.38;
      const fb = this.ac.createGain();
      fb.gain.value = 0.32;
      const wet = this.ac.createGain();
      wet.gain.value = 0.35;
      this.master.connect(this.ac.destination);
      this.master.connect(delay);
      delay.connect(fb).connect(delay);
      delay.connect(wet).connect(this.ac.destination);
      // short noise buffer for the breath at the start of each note
      const len = this.ac.sampleRate * 0.4;
      this.noise = this.ac.createBuffer(1, len, this.ac.sampleRate);
      const d = this.noise.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    }
    this.ac.resume();
    const now = this.ac.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setValueAtTime(this.master.gain.value, now);
    this.master.gain.linearRampToValueAtTime(0.075, now + 2.5);
    this.next = Math.max(this.next || 0, now + 0.3);
    this.step = this.step ?? 3;
    clearInterval(this.timer);
    this.timer = setInterval(() => this.schedule(), 200);
    return true;
  }

  stop() {
    if (!this.ac) return;
    const now = this.ac.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setValueAtTime(this.master.gain.value, now);
    this.master.gain.linearRampToValueAtTime(0, now + 1.5);
    clearInterval(this.timer);
    setTimeout(() => this.ac && this.master.gain.value < 0.001 && this.ac.suspend(), 1800);
  }

  schedule() {
    const scale = [293.66, 349.23, 392.0, 440.0, 523.25, 587.33, 698.46]; // D minor pentatonic
    while (this.next < this.ac.currentTime + 1.2) {
      if (Math.random() < 0.18) { this.next += 1.2 + Math.random() * 1.5; continue; } // rest
      this.step = Math.max(0, Math.min(scale.length - 1, this.step + [-2, -1, -1, 0, 1, 1, 2][Math.floor(Math.random() * 7)]));
      const dur = [0.9, 1.3, 1.8, 2.6][Math.floor(Math.random() * 4)];
      this.note(scale[this.step], this.next, dur);
      this.next += dur * 0.92;
    }
  }

  note(freq, t, dur) {
    const ac = this.ac;
    const env = ac.createGain();
    env.gain.setValueAtTime(0, t);
    env.gain.linearRampToValueAtTime(0.5, t + 0.2);
    env.gain.linearRampToValueAtTime(0.38, t + dur * 0.6);
    env.gain.linearRampToValueAtTime(0, t + dur + 0.25);
    env.connect(this.master);

    const osc = ac.createOscillator();
    osc.type = "sine";
    osc.frequency.value = freq;
    const over = ac.createOscillator();
    over.type = "triangle";
    over.frequency.value = freq * 2;
    const overGain = ac.createGain();
    overGain.gain.value = 0.12;
    // slow vibrato that blooms after the attack
    const lfo = ac.createOscillator();
    lfo.frequency.value = 5;
    const lfoGain = ac.createGain();
    lfoGain.gain.setValueAtTime(0, t);
    lfoGain.gain.linearRampToValueAtTime(freq * 0.006, t + 0.6);
    lfo.connect(lfoGain).connect(osc.frequency);

    osc.connect(env);
    over.connect(overGain).connect(env);

    const breath = ac.createBufferSource();
    breath.buffer = this.noise;
    const band = ac.createBiquadFilter();
    band.type = "bandpass";
    band.frequency.value = freq * 2;
    band.Q.value = 3;
    const breathGain = ac.createGain();
    breathGain.gain.setValueAtTime(0.06, t);
    breathGain.gain.linearRampToValueAtTime(0, t + 0.35);
    breath.connect(band).connect(breathGain).connect(this.master);

    [osc, over, lfo].forEach((o) => { o.start(t); o.stop(t + dur + 0.3); });
    breath.start(t);
  }
}

/* Same start/stop interface for a recorded file, if FLUTE_AUDIO is set. */
class FluteFile {
  constructor(src) {
    this.audio = new Audio(src);
    this.audio.loop = true;
    this.audio.volume = 0;
  }
  start() {
    this.audio.play().catch(() => {});
    window.gsap.to(this.audio, { volume: 0.35, duration: 2.5 });
    return true;
  }
  stop() {
    window.gsap.to(this.audio, { volume: 0, duration: 1.5, onComplete: () => this.audio.pause() });
  }
}

function fluteToggle(scene, ctx) {
  const button = el("button", "stage-ui__button stage-ui__button--sound", ui.soundOn);
  button.type = "button";
  button.setAttribute("aria-pressed", "false");
  let player = null;
  let on = false;

  const set = (value) => {
    if (value && !player) player = FLUTE_AUDIO ? new FluteFile(FLUTE_AUDIO) : new FluteTone();
    if (value && !player.start()) { button.disabled = true; return; } // no audio support: skip quietly
    if (!value && player) player.stop();
    on = value;
    button.textContent = on ? ui.soundOff : ui.soundOn;
    button.setAttribute("aria-pressed", String(on));
  };
  button.addEventListener("click", () => set(!on));

  return {
    activate() { ctx.controls.appendChild(button); },
    deactivate() { if (on) set(false); button.remove(); },
  };
}

/* ---------- Stage 10: the villagers turn as the wanderer passes ----------
   While you read, the wanderer strolls into the village (tied to scroll).
   Each villager starts facing their village; as he comes near they turn to
   face him, and once he has passed they turn to follow him with their eyes. */
function villageTurn(scene, ctx) {
  const { villagers, wanderer } = scene.refs;
  if (!villagers || !wanderer) return null;
  const WALK = 330; // how far he walks, in scene units

  const face = (v, dir) => {
    if (v.want === dir) return;
    v.want = dir;
    ctx.gsap.to(v, {
      dir,
      duration: 0.7,
      ease: "sine.inOut",
      overwrite: true,
      onUpdate: () => v.g.setAttribute("transform", `translate(${v.x} 0) scale(${v.dir.toFixed(3)} 1)`),
    });
  };

  return {
    activate() {},
    deactivate() {},
    progress(p) {
      const w = clamp01((p - 0.12) / 0.7);
      const walked = w * w * (3 - 2 * w) * WALK;
      const bob = -Math.abs(Math.sin(walked * 0.09)) * 2.5;
      wanderer.g.setAttribute("transform", `translate(${walked.toFixed(1)} ${bob.toFixed(1)})`);
      const wx = wanderer.x0 + walked;
      for (const v of villagers) {
        if (wx < v.x - 190) face(v, 1); // not yet noticed: facing the village
        else if (wx < v.x) face(v, -1); // he's coming: turn toward him
        else face(v, 1); // he's passed: turn to follow him
      }
    },
  };
}

const INTERACTIONS = {
  1: seekingMist,
  2: inkBloom,
  3: partingMist,
  4: ropeHold,
  5: breathingGuide,
  6: fluteToggle,
  10: villageTurn,
};

/**
 * Set up the interaction for one stage.
 * @param {object} stage  stage object from content.js
 * @param {object} scene  the Scene from scenes.js (scene.root, scene.refs)
 * @param {object} ctx    see the top of this file
 * @returns {{activate: Function, deactivate: Function, progress?: Function}}
 */
export function initInteraction(stage, scene, ctx) {
  const make = INTERACTIONS[stage.id];
  const handle = make && ctx.gsap ? make(scene, ctx) : null;
  return handle || { activate() {}, deactivate() {} };
}
