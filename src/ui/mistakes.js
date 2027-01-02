import {walkthrough} from "./beginner.js";
import {tracks,digitalTracks} from "../pack/tracks.js";
import { correction } from "../pack/coaching.js";
import { termButtons } from "./terms.js";
import { entries, prompt, reviewAnswer, misses, priority, focusGroups, recallChange } from "../lesson/mistakes.js";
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
    .sort(priority);
}

function reviewPlan(app,all,finished) {
  const groups=focusGroups(all,app.today());
  const pick=groups[0];
  const {total,first,latest}=recallChange(all);
  const course=g=>app.index.find(p=>p.id===g.pack).name;
  const practice=g=>{
    const queue=(g.due.length ? g.due : g.open).slice(0,3);
    return button((g.due.length ? "Review now" : "Practice early")+" · "+queue.length,
      ()=>app.show("mistakes",{queue}),g===pick);
  };
  const repeated=all.filter(m=>m.due && m.due<=app.today() && misses(m)>1);
  return [
    pick && el("section",{class:"panel study focus-pick"},
      el("strong",null,"Lina’s pick · "+pick.topic),
      el("small",null,course(pick)),
      el("p",null,pick.due.length ? pick.due.length+" due · "+
        (misses(pick.due[0])>1 ? "You missed this question more than once. Try explaining your choice." :
        "Start with the earliest due question. Recall the rule before checking the answer.")
        : "You’re caught up. Next review · "+pick.open[0].due),
      pick.due.length ? practice(pick) : null),
    el("details",{class:"panel review-notes recall-change",open:finished},
      el("summary",null,"Recall · "+(total ? first+"/"+total+" → "+latest+"/"+total : "Waiting for two reviews")),
      el("p",null,total ? "Correct on the first and latest scheduled reviews of the same questions. Includes mastered questions."
        : "Compare the same questions after two scheduled reviews on different days. Early practice is excluded."),
      el("small",null,"Tracking starts with version 0.79. Earlier scores are unknown.")),
    repeated.length ? button("Repeated misses due · "+repeated.length,()=>app.show("mistakes",
      {queue:repeated.slice(0,3)})) : null,
    groups.length ? el("details",{class:"panel review-notes topic-review"},
      el("summary",null,"Practice by concept · "+groups.length),
      groups.map(g=>el("section",{class:"study"},el("h3",null,g.topic),
        el("small",null,course(g)+" · "+g.open.length+" open · "+g.due.length+" due"),practice(g)))) : null
  ];
}

export function render(root, app, { queue, finished = false } = {}) {
  const main = el("main");
  const home = () => app.back("home");
  const book = () => app.back("mistakes");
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
        el("p", null, "Missed questions appear here. Answer correctly after 1, 3 and 7 more days to master each one. Early practice leaves the schedule unchanged. A scheduled miss restarts it tomorrow.")),
      el("strong", null, mastered + " / " + all.length + " mastered"),
      bar(mastered, all.length || 1, "academy-bar", "Mastered questions")));
  if (all.length) main.append(...reviewPlan(app,all,finished).filter(Boolean));
  for (const m of all) {
    const pack = app.index.find(p => p.id === m.pack);
    main.append(el("section", { class: "panel study" },
      el("small", null, pack.name + " · " + m.lesson + " · Q" + (m.index + 1)),
      el("h2", null, m.topic),
      misses(m)>1 ? el("small",null,"Repeated · "+(m.partial?"at least ":"")+misses(m)+" misses") : null,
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
    const today=app.today();
    const early=entry.due>today;
    const updated = reviewAnswer(app.save, entry, ok, today);
    const result = updated.mistakes[entries(app.save).indexOf(entry)];
    if (!app.commit(updated, true)) return;
    view.lock();
    const feedback = el("section", { class: "panel study", role: "status" },
      el("h2", null, ok ? "Correct!" : early ? "Review the explanation" : "Let’s try again tomorrow."),
      el("strong",{class:"review-progress"},early ? "Early practice · Schedule unchanged" :
        "Review stage · "+entry.stage+"/3 → "+result.stage+"/3"),
      ok ? null : answerNode(item),
      ok ? null : el("p",{class:"coach-tip"},correction(lesson,item,view.response())), el("p", null, item.explain),
      (tracks.includes(pack.id) || digitalTracks.includes(pack.id)) ? walkthrough(lesson,item) : null,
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
