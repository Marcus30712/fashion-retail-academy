import { starterTerms } from "../pack/academy.js";
import { el, dialog } from "./dom.js";

import { commerceTerms } from "../pack/digitalHelp.js";

const aliases = {
  "gross margin rate":"gross margin", "markup rate":"markup",
  aov:"average order value", ctr:"click-through rate", cpc:"cost per click", cpa:"cost per action", roas:"return on ad spend",
  upt: "units per transaction", atv: "average transaction value",
  cogs: "cost of goods sold", clv: "customer lifetime value",
  kpi: "key performance indicator", otb: "open-to-buy",
  sku: "stock keeping unit", pos: "point of sale", vmd: "visual merchandising",
  cac: "acquisition cost", oms: "order management system",
  sop: "standard operating procedure", vip: "very important person", mae: "mean absolute error",
  ai: "artificial intelligence", "conversion rate": "conversion"
};

// Only expand forms with an unambiguous meaning in a retail note.
const plurals = new Set(["impression","voucher","final customer", "reseller", "supplier", "transaction", "variant",
  "constraint", "seam", "fiber", "touchpoint", "open question", "sku", "kpi", "sop", "vip"]);
const localOnly = new Set(["range", "fit", "transfer", "season", "life cycle", "observation",
  "estimate", "commitment", "confirmation", "expectation", "availability", "follow-up", "premium"]);

export function termsFor(lesson, text) {
  const entries = new Map();
  const words = s => " " + s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim() + " ";
  const body = words(text);
  const pairs = lesson.items.flatMap(i => i.pairs || []);
  const digital = lesson.id?.startsWith("EC") ? commerceTerms.filter(([name,,id]) =>
    id === lesson.id || aliases[name.toLowerCase()] || ["Checkout","Pilot"].includes(name)) : [];
  for (const [name, definition, source] of [...pairs, ...starterTerms, ...digital]) {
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
  return el("details",{class:"more-terms review-notes"},
    el("summary",null,"Key terms · "+buttons.length),
    el("div",{class:"term-links"},buttons));
}

// Preserve punctuation and reading order. Longer phrases take priority.
export function annotated(lesson,text) {
  const names = new Map();
  for (const pair of termsFor(lesson,text)) {
    const key=pair[0].toLowerCase();
    names.set(key,pair);
    if (key.includes(" ")) names.set(key.replaceAll(" ","-"),pair);
    if (aliases[key]) {
      names.set(aliases[key],pair);
      names.set(aliases[key].replaceAll(" ","-"),pair);
    }
    if (plurals.has(key)) names.set(key+"s",pair);
  }
  if (!names.size) return text;
  const patterns=[...names.keys()].sort((a,b)=>b.length-a.length)
    .map(name=>name.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"));
  const match=new RegExp("\\b("+patterns.join("|")+")\\b","gi");
  const used=new Set();
  return text.split(match).map((word,i)=>{
    const pair=names.get(word.toLowerCase());
    if (!(i%2) || !pair || used.has(pair)) return word;
    used.add(pair);
    const [title,body]=pair;
    return el("button",{type:"button",class:"inline-term","aria-haspopup":"dialog",
      onclick:()=>dialog({title,body,buttons:[{label:"Close",kind:"primary"}]})},word);
  });
}
