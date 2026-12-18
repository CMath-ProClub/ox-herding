/* ==========================================================================
   render.js — small helpers that turn content.js strings into DOM.
   Shared by index.html (main.js) and text.html so both show the same words
   the same way. No content lives here.
   ========================================================================== */

import { ui } from "./content.js";

const PLACEHOLDER = /^\s*\[CARTER:/;

const SVG_NS = "http://www.w3.org/2000/svg";

/** Create an SVG element with attributes. */
export function svgEl(tag, attrs = {}) {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v != null) node.setAttribute(k, v);
  }
  return node;
}

/** Create an element with optional class and text. */
export function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

/**
 * Turn a block of text into <p> elements. Blank lines ("\n\n") split
 * paragraphs. Placeholders get a visible dashed outline so they're easy to spot.
 */
export function paragraphs(text, container) {
  String(text)
    .split(/\n\s*\n/)
    .map((s) => s.trim())
    .filter(Boolean)
    .forEach((para) => {
      const p = el("p", null, para);
      if (PLACEHOLDER.test(para)) p.classList.add("placeholder");
      container.appendChild(p);
    });
  return container;
}

/** The red seal-stamp square with a stage number. */
export function seal(id) {
  const s = el("div", "seal", String(id));
  s.setAttribute("aria-hidden", "true");
  return s;
}

/** A plain text panel (heading + paragraphs), e.g. the closing reflection. */
export function textPanel(id, heading, body) {
  const panel = el("article", "panel");
  panel.id = id;
  const h = el("h2", "panel__title", heading);
  h.id = `${id}-title`;
  panel.setAttribute("aria-labelledby", h.id);
  panel.append(h, paragraphs(body, el("div", "panel__text")));
  return panel;
}

/**
 * Build one stage's text panel: title, Verse, In the picture, What it means, seal.
 * Returns an <article>.
 */
export function stagePanel(stage) {
  const panel = el("article", "panel");
  panel.id = `stage-${stage.id}-panel`;
  panel.setAttribute("aria-labelledby", `stage-${stage.id}-title`);

  const title = el("h2", "panel__title");
  title.id = `stage-${stage.id}-title`;
  const hiddenNum = el("span", "visually-hidden", `${ui.stageLabel} ${stage.id}: `);
  title.append(hiddenNum, document.createTextNode(stage.title));
  panel.appendChild(title);

  panel.appendChild(el("h3", "panel__section-label", ui.sectionVerse));
  panel.appendChild(el("blockquote", "panel__verse", stage.verse));
  panel.appendChild(el("p", "panel__credit", stage.verseCredit));

  panel.appendChild(el("h3", "panel__section-label", ui.sectionPicture));
  panel.appendChild(paragraphs(stage.picture, el("div", "panel__text")));

  panel.appendChild(el("h3", "panel__section-label", ui.sectionMeaning));
  panel.appendChild(paragraphs(stage.explanation, el("div", "panel__text")));

  panel.appendChild(seal(stage.id));
  return panel;
}
