import { shifts, runShift } from "../pack/shift.js";
import { el, mount } from "./dom.js";
import { lina } from "./lina.js";

const money = n => (n < 0 ? "−" : "") + "$" + Math.abs(n);
const signed = n => n > 0 ? "+" + n : String(n);
export function challenge(app) {
  const box = el("section", { class: "panel shift", id: "shift" });
  const draw = focus => {
    const state = runShift(app.save.harborShifts);
    const { picks, log, finished, success, sales, stock, profit, guests, team } = state;
    const current = shifts[picks.length];
    const update = next => {
      app.commit({ ...app.save, harborShifts: next });
      draw(true);
    };
    const stat = (name, value) => el("div", null, el("small", null, name), el("b", null, value));
    const result = row => el("p", null, el("strong", null, row.label), " · ", row.sold, " sold · ", money(row.gain), " profit",
      el("br"), row.sold, " × (", money(row.price), " − $20) − $140 − ", money(row.fee), " fees",
      el("br"), row.stock, " left",
      row.missed ? " · " + row.missed + " missed due to " + row.reason : " · All demand served");
    const heading = el("h2", { tabindex: "-1" }, finished ? (success ? "All targets met" : "Review your results") : current.title);
    mount(box,
      el("div", { class: "shift-top" }, el("div", null, el("small", null, finished ? "HARBOR HALL · FINAL REPORT" : "HARBOR HALL · SHIFT " + (picks.length + 1) + " / 5"), heading),
        lina(finished ? (success ? "joy" : "think") : "busy", app.save)),
      el("div", { class: "shift-stats" }, stat("Sales", money(sales)), stat("Profit", money(profit)), stat("Stock", stock), stat("Guests", guests + "/100"), stat("Team", team + "/100")),
      el("p", { class: "muted" }, "Targets · $600 profit · Guests 75+ · Team 75+"),
      log.length ? el("details", { class: "review-notes shift-briefs" },
        el("summary", null, "Previous shift briefs"),
        log.map((entry, i) => el("section", null, el("strong", null, shifts[i].title),
          el("p", null, shifts[i].brief), el("small", null, "Your choice · " + entry.label)))) : null,
      finished ? [
        el("p", null, success ? "You balanced earnings, service and team health. Try another mix and compare." : [
          profit < 600 ? "Find " + money(600 - profit) + " more profit. Compare extra sales with fees." : "",
          guests < 75 ? "Guests need " + (75 - guests) + " more points. Check unmet demand." : "",
          team < 75 ? "Team needs " + (75 - team) + " more points. Plan relief earlier." : ""
        ].join(" ")),
        log.map(result),
        el("button", { class: "btn primary wide", id: "replay", onclick: () => update([]) }, "Replay five shifts"),
        el("small", null, "Replay replaces this report only. Lesson progress and XP stay saved.")
      ] : [
        log.length ? result(log.at(-1)) : null,
        el("p", null, current.brief),
        current.options.map((o, i) => el("button", { class: "shift-option", data: { pick: i }, onclick: () => update([...picks, i]) },
          el("b", null, o.label),
          el("small", null, "Capacity " + (o.capacity ?? 10) + " · Fee " + money(o.fee ?? 0) + (o.supply ? " · Stock +" + o.supply : "") +
            (o.demand ? " · Demand " + o.demand : "") + (o.guests ? " · Guests " + signed(o.guests) : "") + (o.team ? " · Team " + signed(o.team) : ""))))
      ],
      el("details", null, el("summary", null, "How results are calculated"),
        el("p", null, "Start with 32 shirts. Sell the smallest of demand, capacity and stock. Delivery comes only on shift 3. Price is $50 unless marked. Profit deducts $20 per sale, $140 per shift and listed fees."),
        el("p", null, "Both scores start at 80. Apply the listed changes. Guests also gain 2 if all demand is served or lose 2 per missed sale. Scores stay between 0 and 100. Decisions save automatically.")),
      picks.length ? el("button", { class: "btn ghost wide", id: "undo-shift", onclick: () => update(picks.slice(0, -1)) }, "Undo last decision") : null);
    if (focus) {
      heading.focus({ preventScroll: true });
      box.scrollIntoView({ block: "start" });
    }
  };
  draw(false);
  return box;
}
