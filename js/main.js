/* ==========================================================================
   main.js — setup: fills the page from content.js, starts Lenis smooth
   scrolling, registers ScrollTrigger, then hands off to journey.js.
   ========================================================================== */

import { intro, stages, sources, ui } from "./content.js";
import { el, paragraphs } from "./render.js";
import { initJourney } from "./journey.js";

/* ---------- Switches ---------- */
export const CONFIG = {
  useLenis: true, // set to false to use the browser's native scrolling
  debug: false, // set to true to show ScrollTrigger markers
};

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
  paragraphs(intro.body, document.getElementById("intro-body"));
  document.getElementById("scroll-cue-label").textContent = intro.scrollCue;
}

function renderAfter() {
  // (The closing reflection, content.js → finale, appears inside the journey's finale.)
  const cited = document.getElementById("works-cited");
  cited.appendChild(el("h2", null, sources.heading));
  const list = el("ul", "works-cited");
  sources.items.forEach((s) => {
    const li = el("li", null, s);
    if (s.startsWith("[CARTER:")) li.classList.add("placeholder");
    list.appendChild(li);
  });
  cited.appendChild(list);
}

/* ---------- Smooth scrolling + ScrollTrigger ---------- */
function initScrolling() {
  const { gsap, ScrollTrigger, Lenis } = window;
  if (!gsap || !ScrollTrigger) {
    console.warn("GSAP or ScrollTrigger did not load; animations are disabled.");
    return null;
  }
  gsap.registerPlugin(ScrollTrigger);

  if (!CONFIG.useLenis || prefersReducedMotion || !Lenis) return null;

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
// window.oxJourney lets you inspect the timeline from the browser console
window.oxJourney = initJourney({ stages, lenis, reducedMotion: prefersReducedMotion, debug: CONFIG.debug });
