import { el, mount, bar } from "./dom.js";
import { lina } from "./lina.js";
import { academyProgress, coaching, starterTerms } from "../pack/academy.js";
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
  const entries = [...starterTerms];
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
        el("small", null, "Lesson " + rows[0][0]), el("p", null, rows[0][1]),
        rows.length > 1 ? el("details", null, el("summary", null, "Also in " + rows.slice(1).map(r => r[0]).join(", ")),
          rows.slice(1).map(([id, text]) => el("p", null, id + " · " + text))) : null);
    })
      : el("p", null, "No match. Try a shorter word or a lesson number."));
  };
  input.addEventListener("input", filter);
  main.append(el("h1", null, "Retail glossary"), input, status, list);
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
    recipient, el("p", null, row ? "Completed Level " + row.number : "Completed all seven levels"),
    el("h2", null, row?.name || "Fashion Retail Management"),
    el("p", null, (row?.total || 144) + " lessons · Issued " + app.today()),
    el("small", null, "Personal learning record based on saved progress")),
    field, el("small", null, "Your name stays on this screen only. Use Print to save a PDF where supported."),
    button("Print certificate", () => window.print(), "print-award", true),
    button("Back to progress", () => app.show("academy", { back })));
  window.scrollTo(0, 0);
}

export function render(root, app, { back = "chooser", glossary: showTerms = false } = {}) {
  const main = el("main");
  mount(root, el("div", { class: "screen academy-screen" },
    el("header", { class: "top" }, el("button", { class: "btn ghost", onclick: () => app.show(back) }, "← Back"),
      el("b", null, "My academy")), main));
  if (showTerms) return glossary(main, app);
  const { rows, count, total, graduated } = academyProgress(app.save);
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
      el("p", null, graduated ? "You finished every core lesson. Choose one decision from your final challenge and explain its impact." : coaching[next.number - 1]),
      graduated ? button("Graduation certificate", () => certificate(main, app, null, back), "graduate", true)
        : button("Continue · " + next.next.id + " " + next.next.title, () => open(next), "continue-course", true)),
    el("small", null, "Bonus lessons and challenge replays are separate. Finish a level to unlock its certificate."),
    ...rows.map(row => el("section", { class: "panel academy-level" },
      el("small", null, "LEVEL " + row.number + " · " + row.count + " / " + row.total),
      el("h2", null, row.name), bar(row.count, row.total, "academy-bar", row.name),
      row.next ? button("Open level " + row.number, () => open(row))
        : button("View certificate", () => certificate(main, app, row, back), "award-" + row.number))),
    el("details", { class: "panel install-help" }, el("summary", null, "Use on iPhone"),
      el("p", null, "Open the published HTTPS site in Safari. Tap Share, then Add to Home Screen and Add. Open the new icon while online first. A downloaded HTML file is for direct use only."),
      el("p", null, "Export your save in Settings before changing devices or switching to the home screen app. Import replaces the destination save.")));
}
