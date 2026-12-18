/* ==========================================================================
   render.js — turns content.js into page elements. Shared by index.html
   (main.js), text.html (text-page.js) and tools/bake-text.mjs, so all three
   show the same words the same way. No content lives here.
   ========================================================================== */

import { intro, stages, finale, sources, credits, ui } from "./content.js";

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

const sourceById = new Map(sources.items.map((s) => [s.id, s]));

/**
 * Add text to a node, turning *italics*, [links](https://…) and {citations}
 * into elements. Everything else stays plain text (never raw HTML).
 */
export function inline(text, node) {
  const token = /\*([^*]+)\*|\[([^\]]+)\]\((https?:[^)\s]+)\)|\{([\w, ]+)\}/g;
  let last = 0;
  for (const m of text.matchAll(token)) {
    node.append(text.slice(last, m.index));
    last = m.index + m[0].length;
    if (m[1]) {
      node.append(el("em", null, m[1]));
    } else if (m[2]) {
      const a = el("a", null, m[2]);
      a.setAttribute("href", m[3]);
      node.append(a);
    } else {
      node.append(citation(m[4].split(",").map((id) => id.trim())));
    }
  }
  node.append(text.slice(last));
  return node;
}

/** (Hori; Suzuki), each name linked to its entry in Works Cited. */
function citation(ids) {
  const span = el("span", "cite");
  span.append("(");
  ids.forEach((id, i) => {
    const source = sourceById.get(id);
    if (!source) throw new Error(`content.js cites {${id}}, which is not in sources`);
    if (i) span.append("; ");
    const a = el("a");
    a.setAttribute("href", `#source-${id}`);
    span.append(inline(source.cite, a));
  });
  span.append(")");
  return span;
}

/** Turn a block of text into <p> elements; blank lines split paragraphs. */
export function paragraphs(text, container) {
  text
    .split(/\n\s*\n/)
    .map((s) => s.trim())
    .filter(Boolean)
    .forEach((para) => container.append(inline(para, el("p"))));
  return container;
}

/** The red seal-stamp square with a stage number. */
export function seal(id, className = "seal") {
  const s = el("span", className, String(id));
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

/** A stage's name, with "Stage 3: " in front for screen readers. */
function stageHeading(stage, className) {
  const h = el("h2", className);
  h.id = `stage-${stage.id}-title`;
  h.append(el("span", "visually-hidden", `${ui.stageLabel} ${stage.id}: `), stage.title);
  return h;
}

/** Verse, In the picture, What it means, In this version. */
function stageSections(stage) {
  const version = el("section", "panel__version");
  version.append(
    el("h3", "panel__section-label", ui.sectionVersion),
    paragraphs(stage.version, el("div", "panel__text"))
  );
  return [
    el("h3", "panel__section-label", ui.sectionVerse),
    el("blockquote", "panel__verse", stage.verse),
    el("p", "panel__credit", stage.verseCredit),
    el("h3", "panel__section-label", ui.sectionPicture),
    paragraphs(stage.picture, el("div", "panel__text")),
    el("h3", "panel__section-label", ui.sectionMeaning),
    paragraphs(stage.explanation, el("div", "panel__text")),
    version,
  ];
}

/** One stage's text panel for the scroll journey. */
export function stagePanel(stage) {
  const panel = el("article", "panel");
  panel.id = `stage-${stage.id}-panel`;
  panel.setAttribute("aria-labelledby", `stage-${stage.id}-title`);
  panel.append(stageHeading(stage, "panel__title"), ...stageSections(stage), seal(stage.id));
  return panel;
}

/** Works Cited and Credits, each as [heading, body]. */
export function endMatter() {
  const list = el("ul", "works-cited");
  sources.items.forEach((s) => {
    const li = inline(s.entry, el("li"));
    li.id = `source-${s.id}`;
    li.setAttribute("tabindex", "-1"); // so a citation link can move focus here
    list.append(li);
  });
  return [
    [el("h2", null, sources.heading), list],
    [el("h2", null, credits.heading), paragraphs(credits.body, el("div", "credits"))],
  ];
}

/** The whole text version, in reading order. */
export function textDocument() {
  const header = el("header", "doc__header");
  header.append(el("h1", null, intro.title), el("p", "doc__subtitle", intro.subtitle));

  const section = (...children) => {
    const s = el("section", "doc__section");
    s.append(...children);
    return s;
  };

  return [
    header,
    paragraphs(intro.body, el("section", "doc__intro")),
    ...stages.map((stage) => {
      const s = el("section", "doc__stage");
      s.id = `stage-${stage.id}`;
      const head = stageHeading(stage, "doc__stage-title");
      head.prepend(seal(stage.id, "seal seal--inline"));
      s.append(head, ...stageSections(stage));
      return s;
    }),
    section(el("h2", null, finale.heading), paragraphs(finale.reflection, el("div"))),
    ...endMatter().map((children) => section(...children)),
  ];
}
