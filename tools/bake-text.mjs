/* ==========================================================================
   bake-text.mjs — saves a plain copy of the writing into text.html (and the
   introduction into index.html), so it can still be read when JavaScript is
   unavailable, and so the page doesn't jump when the script fills it in.

   Run it from the project folder after editing js/content.js:
     node tools/bake-text.mjs
   ========================================================================== */

import { readFile, writeFile } from "node:fs/promises";

const escape = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/* Just enough of a DOM for render.js. */
class Node {
  constructor(tag) { this.tag = tag; this.attrs = {}; this.children = []; }
  set className(v) { this.attrs.class = v; }
  set id(v) { this.attrs.id = v; }
  set textContent(v) { this.children = [v]; }
  setAttribute(k, v) { this.attrs[k] = v; }
  append(...nodes) { this.children.push(...nodes); }
  prepend(...nodes) { this.children.unshift(...nodes); }
  toString() {
    const attrs = Object.entries(this.attrs).map(([k, v]) => ` ${k}="${escape(String(v)).replace(/"/g, "&quot;")}"`).join("");
    const inner = this.children.map((c) => (c instanceof Node ? c.toString() : escape(String(c)))).join("");
    return `<${this.tag}${attrs}>${inner}</${this.tag}>`;
  }
}
globalThis.document = { createElement: (tag) => new Node(tag) };

const { paragraphs, textDocument } = await import("../js/render.js");
const { intro } = await import("../js/content.js");

async function fill(file, tag, id, body) {
  const url = new URL(`../${file}`, import.meta.url);
  const html = await readFile(url, "utf8");
  const marked = new RegExp(`(<${tag} [^>]*id="${id}"[^>]*>)[\\s\\S]*?(</${tag}>)`);
  if (!marked.test(html)) throw new Error(`${file}: could not find id="${id}"`);
  await writeFile(url, html.replace(marked, (_, open, close) => `${open}${body}${close}`));
  console.log(`${file}: updated #${id}`);
}

await fill("text.html", "main", "doc", `\n${textDocument().join("\n")}\n  `);
await fill("index.html", "div", "intro-body", paragraphs(intro.body, new Node("div")).children.join(""));
await fill("index.html", "h1", "intro-title", escape(intro.title));
await fill("index.html", "p", "intro-subtitle", escape(intro.subtitle));
await fill("index.html", "span", "scroll-cue-label", escape(intro.scrollCue));
