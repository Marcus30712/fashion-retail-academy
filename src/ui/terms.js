import { starterTerms } from "../pack/academy.js";
import { el, dialog } from "./dom.js";

const aliases = {
  upt: "units per transaction", atv: "average transaction value",
  cogs: "cost of goods sold", clv: "customer lifetime value",
  kpi: "key performance indicator", otb: "open-to-buy",
  sku: "stock keeping unit", pos: "point of sale", vmd: "visual merchandising",
  ai: "artificial intelligence", "conversion rate": "conversion"
};

export function termsFor(lesson, text) {
  const entries = new Map();
  const words = s => " " + s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim() + " ";
  const body = words(text);
  const pairs = lesson.items.flatMap(i => i.pairs || []);
  for (const [name, definition] of [...pairs, ...starterTerms]) {
    const key = name.toLowerCase();
    if (body.includes(words(key)) || (aliases[key] && body.includes(words(aliases[key]))))
      entries.set(aliases[key] || key, [name, definition]);
  }
  return [...entries.values()];
}

export function termButtons(lesson, text) {
  const terms = termsFor(lesson, text);
  if (!terms.length) return null;
  return el("div", { class: "term-links" }, el("small", null, "Tap a term for its meaning"),
    terms.map(([title, body]) => el("button", { type: "button", class: "btn ghost",
      onclick: () => dialog({ title, body, buttons: [{ label: "Close", kind: "primary" }] })
    }, title)));
}
