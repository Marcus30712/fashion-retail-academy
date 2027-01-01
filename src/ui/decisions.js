import { decisions, evaluate, history } from "../pack/decisions.js";
import { el, mount, bar } from "./dom.js";
import { lina } from "./lina.js";
import { lang } from "../core/i18n.js";

const button = (text, onclick, primary = false) => el("button", {
  type: "button", class: "btn wide " + (primary ? "primary" : "ghost"), onclick
}, text);

export function decisionPanel(app) {
  const runs = history(app.save);
  const count = decisions.filter(s => runs[s.id]?.length === 2).length;
  const first = decisions.findIndex(s => runs[s.id]?.length !== 2);
  const ko = lang() === "ko";
  const open = index => app.show("decisions", { index });
  return el("section", { class: "panel study decision-cover" },
    el("div", null, lina("busy"), el("small", null, ko ? "무료 매장 운영 훈련" : "FREE PRACTICE"),
      el("h2", null, "Decision Making"), el("b", null, count + " / 10 " + (ko ? "완료" : "completed"))),
    bar(count, decisions.length, "", "Decision Making"),
    button(first < 0 ? "Review results" : Object.keys(runs).length ? "Continue training" : "Start training",
      () => open(Math.max(0, first)), true),
    el("details", null, el("summary", null, ko ? "훈련 선택" : "Choose a shift"),
      decisions.map((s, i) => button((runs[s.id]?.length === 2 ? "✓ " : "") + (i+1) + ". " + s.title +
        (runs[s.id]?.length === 1 ? " · In progress" : ""), () => open(i)))));
}

export function render(root, app, { index = 0 }) {
  const s = decisions[index];
  const runs = history(app.save);
  const previous = runs[s.id] || [];
  const back = () => app.back("advanced");
  function draw(picks, replay = false) {
    const state = evaluate(s, picks);
    const finished = picks.length === 2;
    const success = state.goals.every(g => g[1]);
    const last = state.log.at(-1);
    const next = decisions.findIndex(d => runs[d.id]?.length !== 2);
    const choose = i => {
      const path = [...picks, i];
      // Preserve a completed report until its replacement is ready.
      if (!replay || path.length === 2) {
        if (!app.commit({ ...app.save, decisionRuns: { ...history(app.save), [s.id]: path } }, true)) return;
        runs[s.id] = path;
      }
      draw(path, replay);
    };
    const stats = [["Sales", "$"+state.sales], ["Profit", "$"+state.profit], ["Stock", state.stock],
      ["Customers", state.guests], ["Team", state.team]];
    mount(root, el("main", { class: "screen study math-screen decision-screen" },
      button("← Advanced", back),
      el("strong", null, "Decision Making · " + (index+1) + " / 10"),
      el("section", { class: "panel study" },
        el("div", null, lina(finished ? success ? "joy" : "notes" : "think"),
          el("small", null, finished ? "SHIFT REPORT" : "DECISION " + (picks.length+1) + " / 2"),
          el("h1", null, s.title)),
        el("p", null, last ? last.note : s.brief),
        last ? el("details", null, el("summary", null, "Opening brief"), el("p", null, s.brief)) : null,
        el("small", null, "Opening stock " + s.stock + " · Original price $" + s.price + " · Unit cost $" + s.cost),
        !finished && last?.discount ? el("strong", null, "Markdown continues · $" + (s.price-last.discount) + " per unit") : null,
        el("div", { class: "decision-stats" }, stats.map(([label, value]) =>
          el("div", null, el("small", null, label), el("b", null, value)))),
        finished ? el("h2", null, success ? "All targets met" : "What to improve") : null,
        el("div", { class: "decision-goals" }, state.goals.map(([label, met, advice]) =>
          el("p", null, (finished ? met ? "✓ " : "✗ " : "") + label, finished && !met ? " · " + advice : ""))),
        el("small", null, "Each choice covers one period. Profit here deducts sold stock and listed fees only. Customer and team scores start at 75/100 and are fictional.")),
      state.options.map((m, i) => button(m.label, () => choose(i))),
      state.log.length ? el("section", { class: "panel study decision-log" },
        el("h2", null, "Decision log"),
        state.log.map((m,i) => el("div", null, el("b", null, (i+1) + ". " + m.label),
          el("p", null, m.units + " sold × $" + (s.price-m.discount) + " · Fees $" + m.fee),
          el("small", null, "Customers " + signed(m.guests) + " · Team " + signed(m.team)),
          m !== last ? el("p", null, m.note) : null)),
        el("p", null, "Profit = $" + state.sales + " sales − $" + ((s.stock-state.stock)*s.cost) + " goods sold − $" +
          state.log.reduce((sum,m) => sum+m.fee,0) + " fees = $" + state.profit)) : null,
      finished ? [
        button("Replay this shift", () => draw([], true)),
        next < 0 ? button("Back to Advanced", back, true) :
          button("Next unfinished shift", () => app.show("decisions", { index: next }), true)
      ] : replay ? el("small", null, "Finish both decisions to replace your last report.") : null));
    window.scrollTo(0, 0);
  }
  draw(previous);
}

const signed = n => n > 0 ? "+" + n : String(n);
