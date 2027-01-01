import { visits, tiers, skills, serviceReport } from "../pack/service.js";
import { el, mount } from "./dom.js";
import { lina } from "./lina.js";

const button = (label, onclick, primary = false) => el("button", {
  type: "button", class: "btn wide " + (primary ? "primary" : "ghost"), onclick
}, label);

export function serviceBadges(save) {
  const {results,completed,scores} = serviceReport(save);
  return el("section", {class:"panel study service-badges"},
    el("h2", null, "Service skills · " + completed + " / " + visits.length),
    el("small", null, "Based on your best completed visit per customer. Earn a badge with five perfect visits in one tier."),
    skills.map((skill,i) => el("div",null, skill + " · " + scores[i] + " / " + completed)),
    tiers.map((tier,i) => {
      const n = results.slice(i*5,i*5+5).filter(r=>r?.every(Boolean)).length;
      return el("strong", {class:n===5?"earned":""}, (n===5?"★ ":"☆ ") + tier + " service · " + n + " / 5");
    }));
}

export function servicePanel(app) {
  const {results} = serviceReport(app.save);
  return el("section", {class:"panel study case-cover service-cover"},
    el("div", null, lina("present"), el("small", null, "FREE PRACTICE"),
      el("h2", null, "Customer service"), el("p", null, "Three replies per visit. Your best score stays on this device. No XP required.")),
    tiers.map((tier,i) => el("details", {open:i===0,class:"service-tier"},
      el("summary",null,tier + " · " + results.slice(i*5,i*5+5).filter(Boolean).length + " / 5"),
      visits.slice(i*5,i*5+5).map((v,j) => {
        const index = i*5+j, result = results[index];
        return button(v.name + " · " + v.title + (result ? " · " + result.filter(Boolean).length + "/3" : ""),
          () => app.show("service", {index}));
      }))), serviceBadges(app.save));
}

export function render(root, app, {index = 0}) {
  const v = visits[index];
  const log = [];
  const back = () => {
    app.show("advanced", { section: "service" });
    const tier = root.querySelectorAll(".service-tier")[Math.floor(index/5)];
    tier.open = true;
    tier.querySelectorAll("button")[index%5].focus();
  };
  function draw() {
    const step = v.turns[log.length];
    const score = log.filter(r => r.ok).length;
    let saved = true;
    if (!step) {
      const best = serviceReport(app.save).results[index];
      if (!best || score > best.filter(Boolean).length)
        saved = app.commit({...app.save, serviceResults:{...app.save.serviceResults,[v.name]:log.map(r=>r.ok)}}, true);
    }
    const history = log.map(({turn, reply, reaction, ok}) => el("section", {class:"study"},
      el("strong", null, step ? turn.skill : (ok ? "✓ " : "Review · ") + turn.skill),
      el("p", null, "You · " + reply), el("p", null, v.name + " · " + reaction),
      !step && !ok ? el("p", null, "Try saying · " + turn.choices[turn.best][0]) : null,
      !step ? el("p", null, "Lina · " + turn.coach) : null));
    const heading = el("h1", {tabindex:"-1"}, step ? v.title : "Lina’s feedback");
    mount(root, el("main", {class:"screen study math-screen service-screen"},
      button("← Customer service", back),
      el("section", {class:"panel study"},
        el("div", null, lina(!step && score === log.length ? "joy" : "notes"),
          el("small", null, step ? "REPLY " + (log.length+1) + " / " + v.turns.length : score + " / " + log.length + " recommended replies"),
          heading, el("strong", null, v.name + " · " + v.profile)),
        el("p", null, v.brief),
        step && log.length ? el("details", null, el("summary", null, "Earlier conversation"), el("p", null, v.opening), history) : null,
        el("p", {class:"focus-area"}, v.name + " · “" + (step && log.length ? log.at(-1).reaction : v.opening) + "”")),
      step ? el("section", {class:"study case-options"}, el("strong", null, "What would you say?"),
        step.choices.map(([reply,reaction], i) => button(reply, () => {
          log.push({turn:step, reply, reaction, ok:i === step.best});
          draw();
        }))) : [
        !saved ? el("p",{role:"alert"},"This result could not be saved.") : null,
        el("section", {class:"panel study service-report"}, history),
        button("Try this visit again", () => { log.length = 0; draw(); }),
        button("Choose another customer", back, true)
      ]));
    heading.focus({preventScroll:true});
    window.scrollTo(0,0);
  }
  draw();
}
