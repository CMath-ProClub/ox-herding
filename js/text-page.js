/* ==========================================================================
   text-page.js — renders text.html: 100% of the written content from
   content.js, in reading order, as a clean printable document.
   ========================================================================== */

import { intro, stages, finale, sources, ui } from "./content.js";
import { el, paragraphs } from "./render.js";

document.title = ui.textPageTitle;

const back = document.getElementById("back-link");
back.textContent = ui.backToJourney;
const printBtn = document.getElementById("print-button");
printBtn.textContent = ui.printThis;
printBtn.addEventListener("click", () => window.print());

/* Intro */
document.getElementById("doc-title").textContent = intro.title;
document.getElementById("doc-subtitle").textContent = intro.subtitle;
paragraphs(intro.body, document.getElementById("doc-intro"));

/* Stages */
const stagesRoot = document.getElementById("doc-stages");
stages.forEach((stage) => {
  const sec = el("section", "doc__stage");
  sec.id = `stage-${stage.id}`;

  const head = el("h2", "doc__stage-title");
  const num = el("span", "seal seal--inline", String(stage.id));
  num.setAttribute("aria-hidden", "true");
  head.append(
    num,
    el("span", "visually-hidden", `${ui.stageLabel} ${stage.id}: `),
    document.createTextNode(stage.title)
  );
  sec.appendChild(head);

  sec.appendChild(el("h3", "panel__section-label", ui.sectionVerse));
  sec.appendChild(el("blockquote", "panel__verse", stage.verse));
  sec.appendChild(el("p", "panel__credit", stage.verseCredit));

  sec.appendChild(el("h3", "panel__section-label", ui.sectionPicture));
  paragraphs(stage.picture, sec);

  sec.appendChild(el("h3", "panel__section-label", ui.sectionMeaning));
  paragraphs(stage.explanation, sec);

  stagesRoot.appendChild(sec);
});

/* Closing reflection, sources */
const fin = document.getElementById("doc-finale");
fin.appendChild(el("h2", null, finale.heading));
paragraphs(finale.reflection, fin);

const src = document.getElementById("doc-sources");
src.appendChild(el("h2", null, sources.heading));
const list = el("ul", "works-cited");
sources.items.forEach((s) => {
  const li = el("li", null, s);
  if (s.startsWith("[CARTER:")) li.classList.add("placeholder");
  list.appendChild(li);
});
src.appendChild(list);
