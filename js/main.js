/* ==========================================================================
   main.js — setup: fills the page from content.js, starts Lenis smooth
   scrolling, registers ScrollTrigger, then hands off to journey.js.
   ========================================================================== */

import { intro, stages, ui } from "./content.js";
import { el, endMatter, paragraphs } from "./render.js";
import { initJourney } from "./journey.js";

/* Set to false to use the browser's native scrolling. */
const USE_LENIS = true;

// Reduced motion comes from the system setting. You can also preview it by
// adding ?motion=reduce to the address (e.g. index.html?motion=reduce).
const prefersReducedMotion =
  window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
  new URLSearchParams(location.search).get("motion") === "reduce";
document.documentElement.classList.toggle("reduced-motion", prefersReducedMotion);

/* ---------- Fill static text from content.js ---------- */
function renderIntro() {
  document.title = ui.siteTitle;
  const link = document.getElementById("read-as-text");
  link.textContent = ui.readAsText;
  document.getElementById("journey").setAttribute("aria-label", ui.journeyLabel);

  document.getElementById("intro-title").textContent = intro.title;
  document.getElementById("intro-subtitle").textContent = intro.subtitle;
  const body = document.getElementById("intro-body");
  body.replaceChildren(); // index.html holds a saved copy for when scripts fail
  paragraphs(intro.body, body);
  document.getElementById("scroll-cue-label").textContent = intro.scrollCue;
}

function renderAfter() {
  // (The closing reflection, content.js → finale, appears inside the journey's finale.)
  const after = document.getElementById("after");
  endMatter().forEach((children) => {
    const block = el("article", "after__block");
    block.append(...children);
    after.append(block);
  });
}

/* ---------- Smooth scrolling + ScrollTrigger ---------- */
function initScrolling() {
  const { gsap, ScrollTrigger, Lenis } = window;
  if (!gsap || !ScrollTrigger) return null; // journey.js falls back to plain scrolling
  gsap.registerPlugin(ScrollTrigger);

  if (!USE_LENIS || prefersReducedMotion || !Lenis) return null;

  const lenis = new Lenis({ duration: 1.4, smoothWheel: true });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
  return lenis;
}

/* ---------- Start ---------- */
renderIntro();
renderAfter();
const lenis = initScrolling();
initJourney({ stages, lenis, reducedMotion: prefersReducedMotion });
