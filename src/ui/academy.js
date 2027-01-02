import { commerceTerms } from "../pack/digitalHelp.js";
import { catalog } from "../pack/catalog.js";
import { personal } from "./personal.js";
import { calendar } from "./calendar.js";
import { el, mount, bar } from "./dom.js";
import { lina } from "./lina.js";
import { learningReport, academyProgress, remainingText, coaching, starterTerms } from "../pack/academy.js";
import { tracks } from "../pack/tracks.js";

const button = (text, onclick, id, primary = false) => el("button", {
  type: "button", id, class: "btn wide " + (primary ? "primary" : "ghost"), onclick
}, text);

export function tools(app, back) {
  return el("div", { class: "academy-tools" },
    button("My progress", () => app.show("academy", { back }), "dashboard"),
    button("Glossary", () => app.show("academy", { back, glossary: true }), "glossary"));
}

async function glossary(main, app) {
  const list = el("div", { class: "definitions" });
  const status = el("small", { role: "status" }, "Loading course terms…");
  const input = el("input", { type: "search", placeholder: "Try SKU, margin or 38-1", "aria-label": "Search terms and lessons" });
  const entries = [...starterTerms, ...commerceTerms];
  // Show bundled essentials while the remaining chapters load.
  let missing = 0;
  const filter = () => {
    const query = input.value.toLowerCase().trim();
    const groups = new Map();
    for (const [term, definition, lesson] of entries) {
      const key = term.toLowerCase();
      if (!groups.has(key)) groups.set(key, { term, meanings: new Map() });
      const meanings = groups.get(key).meanings;
      if (!meanings.has(lesson)) meanings.set(lesson, definition);
    }
    const matches = [...groups.values()].filter(({ term, meanings }) =>
      [term, ...meanings.keys(), ...meanings.values()].join(" ").toLowerCase().includes(query));
    status.textContent = matches.length + (matches.length === 1 ? " term" : " terms") +
      (missing ? " · Some chapters unavailable. Reconnect and reopen." : "");
    mount(list, matches.length ? matches.map(({ term, meanings }) => {
      const rows = [...meanings];
      return el("section", { class: "panel" }, el("h2", null, term),
        el("small", null, rows[0][0].startsWith("Store floor") ? rows[0][0] : "Lesson " + rows[0][0]), el("p", null, rows[0][1]),
        rows.length > 1 ? el("details", null, el("summary", null, "Also in " + rows.slice(1).map(r => r[0]).join(", ")),
          rows.slice(1).map(([id, text]) => el("p", null, id + " · " + text))) : null);
    })
      : el("p", null, "No match. Try a shorter word or a lesson number."));
  };
  input.addEventListener("input", filter);
  main.append(el("h1", null, "Retail glossary"), input, status, list);
  filter();
  const packs = tracks.map(id => app.index.find(p => p.id === id)).filter(Boolean);
  for (const pack of packs) {
    if (!main.isConnected) return;
    const results = await Promise.all(pack.chapters.map(c => app.loadChapter(pack, c.id)));
    for (const result of results) {
      if (!result.ok) { missing++; continue; }
      for (const lesson of result.chapter.lessons) {
        for (const item of lesson.items) if (item.type === "match") {
          for (const [term, definition] of item.pairs) entries.push([term, definition, lesson.id]);
        }
      }
    }
  }
  entries.sort((a, b) => a[0].localeCompare(b[0], "en"));
  filter();
}

function certificate(main, app, row, back) {
  const recipient = el("strong", { class: "recipient" });
  const field = el("input", { placeholder: "Optional display name", maxlength: 48, "aria-label": "Name on certificate",
    oninput: e => { recipient.textContent = e.target.value.trim(); } });
  mount(main, el("article", { class: "award" },
    el("small", null, "FASHION RETAIL MANAGEMENT ACADEMY"),
    el("div", { class: "award-seal" }, "FR"),
    el("h1", null, row ? "Certificate of Completion" : "Certificate of Graduation"),
    recipient, el("p", null, row ? (row.number ? "Completed Level " + row.number : "Completed course") : "Completed all seven levels"),
    el("h2", null, row?.name || "Fashion Retail Management"),
    el("p", null, (row?.total || 144) + " required lessons completed · Issued " + app.today() + " · v" + (window.APP_VERSION || "dev")),
    el("small", null, "Personal record based on saved progress. No accreditation or external verification.")),
    field, el("small", null, "Your name stays on this screen only. Use Print to save a PDF where supported."),
    button("Print certificate", () => window.print(), "print-award", true),
    button("Back to progress", () => app.show("academy", { back })));
  window.scrollTo(0, 0);
}

function insights(app, areas, practice) {
  const sum = key => areas.reduce((n, area) => n + area[key], 0);
  const total = sum("total");
  const focus = practice[0];
  const weakest = areas.map((a, i) => ({ ...a, i })).filter(a => a.total && a.correct < a.total)
    .sort((a,b) => a.correct / a.total - b.correct / b.total)[0];
  return el("section", { class: "panel study learning-report" },
    el("h2", null, "First-try accuracy"),
    weakest ? el("p", { class: "focus-area" }, "Lowest first-try accuracy · Level " + (weakest.i + 1) +
      " · " + weakest.correct + "/" + weakest.total + " correct across " + weakest.measured +
      (weakest.measured === 1 ? " scored lesson" : " scored lessons") + ". " + coaching[weakest.i]) : null,
    total ? accuracy(sum("correct"), total, "Overall") : null,
    el("small", null, "Based on the latest run of each scored core lesson. Retries and speaking cards are excluded. Replay older lessons to add scores."),
    total ? el("small", null, sum("measured") + " lessons scored") : null,
    el("div", null, lina(focus ? "notes" : "present"),
      el("b", null, focus ? "Lina’s review picks" : "Lina’s tip"),
      el("p", null, focus ? "Start with " + focus.topic + ". These lessons had the lowest first-try scores."
        : total ? "Every recorded answer was right on the first try. Try a case study to apply what you know."
        : "Finish a lesson to see your first score. I’ll suggest up to three lessons with the lowest accuracy.")),
    practice.map(item => button("Review " + item.lessonId + " · " + item.title + " (" + item.correct + "/" + item.total + ")", () => {
      app.commit({ ...app.save, currentPack: item.id });
      app.show("lesson", { lessonId: item.lessonId });
    }, "review-" + item.lessonId, item === focus)));
}

function accuracy(correct, total, name) {
  const label = "First try · " + correct + "/" + total + " correct · " + Math.round(1000 * correct / total) / 10 + "%";
  return el("div", { class: "score-line" }, el("small", null, label),
    bar(correct, total, "academy-bar", name + " accuracy"));
}

export function render(root, app, { back = "chooser", glossary: showTerms = false } = {}) {
  const main = el("main");
  mount(root, el("div", { class: "screen academy-screen" },
    el("header", { class: "top" }, el("button", { class: "btn ghost", onclick: () => app.back(back) }, "← Back"),
      el("b", null, "My academy")), main));
  if (showTerms) return glossary(main, app);
  const { rows, count, total, graduated } = academyProgress(app.save);
  const { areas, practice, subjects } = learningReport(app.save);
  const report = catalog(app.index, app.save);
  const next = rows.find(r => r.next);
  const open = row => {
    app.commit({ ...app.save, currentPack: row.id });
    app.show("home");
  };
  main.append(el("h1", null, "My progress"),
    el("section", { class: "panel academy-summary" },
      lina(graduated ? "joy" : "notes", app.save),
      el("small", null, "CORE LESSONS"),
      el("h2", null, count + " / " + total + " · " + Math.round(1000 * count / total) / 10 + "%"),
      bar(count, total, "academy-bar", "Course progress"),
      el("strong", { class: "remaining" }, remainingText(app.save)),
      el("p", null, graduated ? "You finished every core lesson. Choose one decision from your final challenge and explain its impact." : coaching[next.number - 1]),
      graduated ? button("Graduation certificate", () => certificate(main, app, null, back), "graduate", true)
        : button("Continue · " + next.next.id + " " + next.next.title, () => open(next), "continue-course", true)),
    el("section", { class: "panel track-progress" },
      el("h2", null, "All courses · " + report.done + "/" + report.total),
      report.groups.map(g => el("div", null,
        el("p", null, g.label + " · " + g.done + "/" + g.total),
        bar(g.done, g.total, "map-bar", g.label))),
      el("small", null, "Only Core Academy lessons count toward graduation.")),
    el("details",{class:"panel review-notes extra-certificates"},
      el("summary",null,"Digital & bonus certificates"),
      el("small",null,"Complete every lesson in a course. The issue date is the day you generate the record."),
      report.groups.filter(g=>["digital","bonus"].includes(g.key)).flatMap(g=>g.courses.map(({pack,done,total})=>
        total && done===total ? button("Certificate · "+pack.name,()=>certificate(main,app,{name:pack.name,total},back),"record-"+pack.id)
          : el("p",null,pack.name+" · "+done+" / "+total)))),
    personal(app,practice[0]),
    calendar(app, total-count),
    insights(app, areas, practice),
    subjects.length ? el("details", {class:"panel review-notes module-scores"},
      el("summary",null,"Module accuracy · " + subjects.length + " scored"),
      el("small",null,"Lowest first. Only completed lessons with recorded scores count."),
      subjects.map(s => el("section",{class:"study"}, el("strong",null, s.number + " · " + s.title),
        accuracy(s.correct,s.total,s.title)))) : null,
    el("small", null, "Finish a core level to unlock its certificate."),
    ...rows.map((row, i) => el("section", { class: "panel academy-level" },
      el("small", null, "LEVEL " + row.number + " · " + row.count + " / " + row.total),
      el("h2", null, row.name), bar(row.count, row.total, "academy-bar", row.name),
      areas[i].total ? accuracy(areas[i].correct, areas[i].total, row.name) : el("small", null, "No scores yet"),
      row.next ? button("Open level " + row.number, () => open(row))
        : button("View certificate", () => certificate(main, app, row, back), "award-" + row.number))),
    el("details", { class: "panel install-help" }, el("summary", null, "Use on iPhone"),
      el("p", null, "Open the published HTTPS site in Safari. Tap Share, then Add to Home Screen and Add. Open the new icon while online first. A downloaded HTML file is for direct use only."),
      el("p", null, "Export your save in Settings before changing devices or switching to the home screen app. Import replaces the destination save.")));
}
