import { visits } from "../pack/service.js";
import { el, mount } from "./dom.js";
import { lina } from "./lina.js";

const button = (label, onclick, primary = false) => el("button", {
  type: "button", class: "btn wide " + (primary ? "primary" : "ghost"), onclick
}, label);

export function servicePanel(app) {
  return el("section", {class:"panel study case-cover service-cover"},
    el("div", null, lina("present"), el("small", null, "FREE PRACTICE"),
      el("h2", null, "Customer service"), el("p", null, "Choose a customer. Three replies per visit. No XP or saved scores.")),
    visits.map((v,index) => button(v.name + " · " + v.title, () => app.show("service", {index}))));
}

export function render(root, app, {index = 0}) {
  const v = visits[index];
  const log = [];
  const back = () => {
    app.show("advanced");
    root.querySelector(".service-cover").scrollIntoView();
  };
  function draw() {
    const step = v.turns[log.length];
    const score = log.filter(r => r.ok).length;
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
        el("section", {class:"panel study service-report"}, history),
        button("Try this visit again", () => { log.length = 0; draw(); }),
        button("Choose another customer", back, true)
      ]));
    heading.focus({preventScroll:true});
    window.scrollTo(0,0);
  }
  draw();
}
