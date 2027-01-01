import { starterTerms } from "../pack/academy.js";
import { el, dialog } from "./dom.js";

const aliases = {
  upt: "units per transaction", atv: "average transaction value",
  cogs: "cost of goods sold", clv: "customer lifetime value",
  kpi: "key performance indicator", otb: "open-to-buy",
  sku: "stock keeping unit", pos: "point of sale", vmd: "visual merchandising",
  cac: "acquisition cost", oms: "order management system",
  sop: "standard operating procedure", vip: "very important person", mae: "mean absolute error",
  ai: "artificial intelligence", "conversion rate": "conversion"
};

// Only expand forms with an unambiguous meaning in a retail note.
const plurals = new Set(["final customer", "reseller", "supplier", "transaction", "variant",
  "constraint", "seam", "fiber", "touchpoint", "open question", "sku", "kpi", "sop", "vip"]);
const localOnly = new Set(["range", "fit", "transfer", "season", "life cycle", "observation",
  "estimate", "commitment", "confirmation", "expectation", "availability", "follow-up", "premium"]);

export function termsFor(lesson, text) {
  const entries = new Map();
  const words = s => " " + s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim() + " ";
  const body = words(text);
  const pairs = lesson.items.flatMap(i => i.pairs || []);
  for (const [name, definition, source] of [...pairs, ...starterTerms]) {
    const key = name.toLowerCase();
    if (key === "transaction" && !/\btransactions?\b/.test(body.replace(/units per transaction|average transaction value/g, ""))) continue;
    if (source && localOnly.has(key) && source !== lesson.id) continue;
    if (body.includes(words(key)) || (plurals.has(key) && body.includes(words(key + "s"))) || (aliases[key] && body.includes(words(aliases[key]))))
      entries.set(aliases[key] || key, [name, definition]);
  }
  return [...entries.values()];
}

export function termButtons(lesson, text) {
  const terms = termsFor(lesson, text);
  if (!terms.length) return null;
  const buttons = terms.map(([title, body]) => el("button", { type: "button", class: "btn ghost",
      onclick: () => dialog({ title, body, buttons: [{ label: "Close", kind: "primary" }] })
    }, title));
  return el("div", { class: "term-links" }, el("small", null, "Tap a term for its meaning"),
    buttons.slice(0, 3),
    buttons.length > 3 ? el("details", {class:"more-terms"},
      el("summary",null,"More terms (" + (buttons.length - 3) + ")"),
      el("div",{class:"term-links"},buttons.slice(3))) : null);
}
