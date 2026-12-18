/* ==========================================================================
   text-page.js — fills text.html with every word in content.js, in reading
   order. The page already holds a saved copy of the same text (written by
   tools/bake-text.mjs) for browsers where this script can't run.
   ========================================================================== */

import { ui } from "./content.js";
import { textDocument } from "./render.js";

document.title = ui.textPageTitle;
document.getElementById("back-link").textContent = ui.backToJourney;

const print = document.getElementById("print-button");
print.textContent = ui.printThis;
print.hidden = false;
print.addEventListener("click", () => window.print());

document.getElementById("doc").replaceChildren(...textDocument());
