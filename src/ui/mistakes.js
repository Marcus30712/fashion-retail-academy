import { termButtons } from "./terms.js";
import { entries, prompt, reviewAnswer } from "../lesson/mistakes.js";
import { lessonChapter } from "../appstate.js";
import { judge } from "../lesson/judge.js";
import { newSeed } from "../core/shuffle.js";
import { renderItem, answerNode } from "./items.js";
import { el, mount, bar } from "./dom.js";
import { lina } from "./lina.js";

const button = (label, onclick, primary = false) =>
  el("button", { class: "btn wide " + (primary ? "primary" : "ghost"), onclick }, label);

export function list(app) {
  return entries(app.save).filter(m => lessonChapter(app.index.find(p => p.id === m.pack), m.lesson))
    .sort((a,b) => (a.due || "z").localeCompare(b.due || "z"));
}

export function reviewCard(app) {
  const all = list(app);
  const due = all.filter(m => m.due && m.due <= app.today());
  return el("section", { class: "panel study", id: "smart-review" },
    el("h2", null, "Smart review"),
    el("small", null, due.length + " due today · " + all.filter(m => !m.due).length + " mastered"),
    due.length ? button("Review today · " + due.length, () => app.show("mistakes", { queue: due }), true) : null,
    button("Mistake notebook", () => app.show("mistakes")));
}

export function render(root, app, { queue, finished = false } = {}) {
  const main = el("main");
  const home = () => app.show("home");
  const book = () => app.show("mistakes");
  mount(root, el("div", { class: "screen academy-screen" },
    el("header", { class: "top" }, el("button", { class: "btn ghost", onclick: queue ? book : home }, "← Back"),
      el("b", null, "Smart review")), main));
  if (queue?.length) return question(main, app, queue);
  const all = list(app);
  const mastered = all.filter(m => !m.due).length;
  main.append(el("h1", null, "Mistake notebook"),
    el("section", { class: "panel study learning-report" },
      el("div", null, lina(finished ? "joy" : "notes"),
        el("b", null, finished ? "Lina · Great work finishing your review!" : "Lina’s review plan"),
        el("p", null, "Missed questions appear here. Answer correctly after 1, 3 and 7 more days to master each one. Early practice won’t advance the schedule. A miss restarts it tomorrow.")),
      el("strong", null, mastered + " / " + all.length + " mastered"),
      bar(mastered, all.length || 1, "academy-bar", "Mastered questions")));
  for (const m of all) {
    const pack = app.index.find(p => p.id === m.pack);
    main.append(el("section", { class: "panel study" },
      el("small", null, pack.name + " · " + m.lesson + " · Q" + (m.index + 1)),
      el("h2", null, m.topic),
      typeof m.question === "string" ? el("p", null, m.question) : null,
      el("b", null, m.due ? m.stage + "/3 · " + (m.due <= app.today() ? "Due now" : "Next " + m.due) : "Mastered"),
      m.due ? button("Practice question", () => app.show("mistakes", { queue: [m] })) : null));
  }
}

async function question(main, app, queue) {
  const [entry, ...rest] = queue;
  const pack = app.index.find(p => p.id === entry.pack);
  const ch = lessonChapter(pack, entry.lesson);
  const next = () => app.show("mistakes", { queue: rest, finished: true });
  main.textContent = "Loading question…";
  const r = await app.loadChapter(pack, ch.id);
  if (!main.isConnected) return;
  const lesson = r.ok && r.chapter.lessons.find(l => l.id === entry.lesson);
  const item = lesson?.items?.[entry.index];
  if (!r.ok) return mount(main, "Reconnect to load this question.", button("Retry", () => question(main, app, queue)));
  if (!item || prompt(item) !== entry.prompt) return mount(main, "This question has changed.",
    button("Remove outdated question", () => {
      if (app.commit({ ...app.save, mistakes: entries(app.save).filter(m => m !== entry) }, true)) next();
    }));
  const check = button("Check answer", () => {
    const ok = judge(item, view.response());
    const updated = reviewAnswer(app.save, entry, ok, app.today());
    const result = updated.mistakes[entries(app.save).indexOf(entry)];
    if (!app.commit(updated, true)) return;
    view.lock();
    const feedback = el("section", { class: "panel study", role: "status" },
      el("h2", null, ok ? "Correct!" : "Let’s try again tomorrow."),
      ok ? null : answerNode(item), el("p", null, item.explain),
      termButtons(lesson, item.explain),
      el("details", { class: "review-notes" }, el("summary", null, "Review lesson · " + lesson.title),
        lesson.cards.map(card => el("p", null, card.say))),
      el("b", null, result.due ? "Next review · " + result.due : "Mastered"),
      button(rest.length ? "Next question" : "Finish review", next, true));
    check.replaceWith(feedback);
    feedback.scrollIntoView({ block: "nearest" });
  }, true);
  check.disabled = true;
  const view = renderItem(item, newSeed(), ready => check.disabled = !ready);
  mount(main, el("article", { class: "panel study item-view" },
    el("small", null, entry.topic + " · " + queue.length + " remaining"),
    el("h1", { class: "q" }, item.q || "Choose the best response."), view.node, check));
}
