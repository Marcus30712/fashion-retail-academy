import { metrics } from "./calculator.js";
import { extra } from "../pack/formulas.js";
import { el, mount } from "./dom.js";
import { tracks } from "../pack/tracks.js";
import { drills } from "../pack/math.js";
import { studies } from "../pack/studies.js";
import { decisions } from "../pack/decisions.js";
import { weeks } from "../pack/week.js";
import { visits } from "../pack/service.js";
import { starterTerms } from "../pack/academy.js";
import { guide, guides } from "./visuals.js";
import { cases } from "../reward/insights.js";

export function bookmark(app, key, title, changed = () => {}) {
  const button = el("button", {type:"button", class:"mark", onclick: () => {
    const keys = new Set(app.save.bookmarks || []);
    if (!keys.delete(key)) keys.add(key);
    if (app.commit({...app.save, bookmarks:[...keys]}, true)) {
      refresh();
      changed();
    }
  }});
  function refresh() {
    const saved = app.save.bookmarks?.includes(key);
    button.textContent = saved ? "★" : "☆";
    button.setAttribute("aria-pressed", String(Boolean(saved)));
    button.setAttribute("aria-label", "Bookmark " + title);
  }
  refresh();
  return button;
}

function practice(app) {
  const rows = [];
  for (const [screen, label, items] of [
    ["math","Retail Math",drills], ["studies","Case Studies",studies],
    ["service","Customer service",visits], ["decisions","Decision Making",decisions],
    ["week","Business Simulation",weeks]
  ]) items.forEach((item,index) => rows.push({
    key:screen + ":" + (item.id ?? item.name), label, title:item.title,
    notes:[item.question, item.formula, item.profile, item.brief, item.goal].filter(Boolean),
    open:() => app.show(screen, {index, id:item.id})
  }));
  for (const [title,definition,source] of starterTerms)
    rows.push({key:"term:"+title, title, label:"Glossary", notes:[definition,source]});
  for (const entry of guides) rows.push({key:"guide:"+entry[2], title:entry[2],
    label:"Visual guides · "+entry[1], notes:[entry[4]], visual:entry});
  for (const [id,cost,title] of cases) rows.push({key:"insight:"+id,title,
    label:"Special insights", notes:[cost+" XP to unlock"], open:()=>app.show("advanced",{section:"insights"})});
  for (const [section,title] of [["calculator","Retail Calculator"],["shift","Harbor Hall"]])
    rows.push({key:"tool:"+section,title,label:"Advanced",notes:[],open:()=>app.show("advanced",{section})});
  for (const [title] of [...metrics,...extra]) rows.push({key:"formula:"+title, title, label:"Formula Dictionary",
    notes:[],open:()=>{app.formula=title; app.show("advanced",{section:"dictionary"});}});
  return rows;
}

const normalize = text => text.toLowerCase().replace(/[‐‑–—]/g,"-").replace(/\s+/g," ").trim();

export async function render(root, app) {
  const input = el("input",{type:"search", "aria-label":"Search library", placeholder:"Try 5-3, stock or gross margin"});
  const status = el("small",{role:"status"},"Loading lessons…");
  const list = el("div",{class:"study"});
  const filter = el("button",{class:"btn ghost","aria-pressed":"false", onclick:()=>{
    savedOnly = !savedOnly;
    filter.setAttribute("aria-pressed",String(savedOnly));
    draw();
  }}, "★ Bookmarks");
  let savedOnly = false, missing = 0;
  filter.disabled = true;
  const rows = [];
  const main = el("main",{class:"study library"},el("h1",null,"Search & bookmarks"),
    input,filter,status,list);
  mount(root,el("div",{class:"screen academy-screen"},
    el("header",{class:"top"},el("button",{class:"btn ghost",onclick:()=>app.back("home")},"← Back")),main));
  function draw() {
    const words = normalize(input.value).split(" ");
    const matches = rows.filter(r => (!savedOnly || app.save.bookmarks?.includes(r.key)) &&
      words.every(w => r.text.includes(w)));
    status.textContent = (matches.length ? matches.length+" results" : savedOnly ? "No matching bookmarks. Tap ☆ to save an item." : "No matches. Try another keyword.") +
      (missing ? " · Unavailable chapters: "+missing : "");
    mount(list,matches.map(row => {
      const detail = el("details", {ontoggle:()=>{
        if (!detail.open || detail.children.length > 1) return;
        for (const note of row.notes) detail.append(el("p",null,note));
        const query = normalize(input.value);
        if (query && row.extra && !normalize([row.label,row.title,...row.notes].join(" ")).includes(query)) {
          const excerpt = row.extra.find(line=>line && normalize(line).includes(query));
          if (excerpt) detail.append(el("p",{class:"muted"},"Related text · "+excerpt));
        }
        if (row.visual) detail.append(guide(row.visual));
        if (row.open) detail.append(el("button",{class:"btn ghost",onclick:row.open},"Open practice"));
      }},el("summary",null,el("small",null,row.label),el("strong",null,row.title)));
      return el("article",{class:"panel library-row"},detail,
        bookmark(app,row.key,row.title,()=>{ if (savedOnly) draw(); }));
    }));
  }
  const jobs = [];
  for (const id of [...tracks,"store-floor"]) {
    const pack = app.index.find(p=>p.id===id);
    if (pack) for (const chapter of pack.chapters) jobs.push({pack,chapter});
  }
  for (let i=0; i<jobs.length; i+=6) {

    const batch = jobs.slice(i,i+6);
    const results = await Promise.all(batch.map(j=>app.loadChapter(j.pack,j.chapter.id)));
    results.forEach((result,j)=>{
      if (!result.ok) { missing++; return; }
      const {pack,chapter} = batch[j];
      for (const lesson of result.chapter.lessons) rows.push({
        key:pack.id+":"+lesson.id, label:pack.name+" · "+lesson.id, title:lesson.title,
        notes:[lesson.goal,...lesson.cards.map(c=>c.say),...(lesson.summary || [])],
        extra:[chapter.title,...lesson.items.flatMap(q=>[q.q, q.concept, q.text, q.explain, q.model])]});
    });
  }
  rows.push(...practice(app));
  for (const row of rows) row.text = normalize([row.title,row.label,...row.notes,...(row.extra||[])].join(" "));
  filter.disabled = false;
  input.oninput = draw;
  draw();
}
