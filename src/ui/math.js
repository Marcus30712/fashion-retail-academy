import { commerceMath } from "../pack/commerce.js";
import { guidance, drills, groups, solved, parseAnswer } from "../pack/math.js";
import { el, mount, bar } from "./dom.js";
import { lina } from "./lina.js";
import { lang } from "../core/i18n.js";

const button = (label, onclick, primary = false) => el("button", {
  type: "button", class: "btn wide " + (primary ? "primary" : "ghost"), onclick
}, label);

const standard = { drills, groups, solved, title: "Retail Math", key: "mathSolved" };

export function mathPanel(app, commerce = false) {
  const { drills, groups, solved, title } = commerce ? commerceMath : standard;
  const done = solved(app.save);
  const index = drills.findIndex(d => !done.includes(d.id));
  const ko = lang() === "ko";
  return el("section", { class: "panel study math-cover" },
    el("div", null, lina("measure"), el("small", null, ko ? "무료 연습" : "FREE PRACTICE"),
      el("h2", null, title), el("b", null, done.length + " / " + drills.length, ko ? " 완료" : " solved")),
    bar(done.length, drills.length, "", title),
    app.retail && !commerce ? button("Formula dictionary", () => app.show("advanced", {section:"dictionary"})) : null,
    button(index < 0 ? (ko ? "다시 연습하기" : "Practice again") : done.length ? (ko ? "이어서 풀기" : "Continue practice") : (ko ? "계산 연습 시작" : "Start practice"),
      () => app.show("math", { commerce, index: Math.max(0, index) }), true),
    el("details", null, el("summary", null, ko ? "전체 문제 보기" : "Choose an exercise"),
      groups.map((name, group) => el("section", null, el("h3", null, name),
        drills.slice(group*5, group*5+5).map((d, i) => button(
          (done.includes(d.id) ? "✓ " : "") + (group*5+i+1) + ". " + d.title,
          () => app.show("math", { commerce, index: group*5+i })))))));
}

export function render(root, app, { index = 0, commerce = false }) {
  const { drills, groups, solved, title, key } = commerce ? commerceMath : standard;
  const d = drills[index];
  const back = () => app.back("advanced");
  const input = el("input", { id: "math-answer", inputmode: "decimal", autocomplete: "off", placeholder: "0", "aria-describedby": "math-guide" });
  const feedback = el("div", { class: "math-feedback", role: "status", tabindex: "-1" });
  const check = el("button", { class: "btn primary wide", type: "submit" }, "Check answer");
  const [start, work] = commerce ? [d.hint, d.work] : guidance[d.id];
  const hint = el("details", null, el("summary", null, "Formula hint"), el("p", null, start), el("strong", null, d.formula));
  const reading = {
    profit: ["67866", "Gross profit"],
    margin: ["67866", "Gross profit margin"],
    "break-even": ["68116", "Break-even units"],
    turnover: ["67893", "Inventory turnover"]
  }[d.id];
  const solution = () => el("div", { class: "study" },
    el("strong", null, d.formula),
    el("ol", { class: "math-steps" }, [start, work, d.steps + " = " + d.answer + " " + d.unit].map(line => el("li", null, line))),
    el("p", null, d.meaning),
    reading && el("a", { class: "src-url", target: "_blank", rel: "noopener noreferrer",
      href: "https://github.com/openstax/osbooks-principles-accounting-bundle/blob/main/modules/m" + reading[0] + "/index.cnxml"
    }, "OpenStax · " + reading[1]));
  function submit(e) {
    e.preventDefault();
    if (input.disabled) return;
    const value = parseAnswer(input.value);
    if (value === null) {
      mount(feedback, "Use numbers only, without units or thousands separators.");
      input.focus();
      return;
    }
    if (value !== d.answer) {
      mount(feedback, el("strong", null, "Try again"), el("p", null, d.formula),
        el("details", null, el("summary", null, "See worked solution"), solution()));
      input.select();
      return;
    }
    const done = solved(app.save);
    const saved = done.includes(d.id) || app.commit({ ...app.save, [key]: [...done, d.id] }, true);
    input.disabled = true;
    hint.open = false;
    check.hidden = true;
    const next = drills.findIndex((_, offset) =>
      ![...done, d.id].includes(drills[(index + offset + 1) % drills.length].id));
    const target = next < 0 ? index + 1 : (index + next + 1) % drills.length;
    mount(feedback, el("strong", { class: "math-ok" }, "Correct!"), solution(),
      saved ? null : el("p", null, "This result could not be saved."),
      target < drills.length ? button("Next exercise", () => app.show("math", { commerce, index: target }), true)
        : button("Back to Advanced", back, true));
    feedback.focus();
  }
  mount(root, el("main", { class: "screen study math-screen" },
    button("← Advanced", back),
    el("strong", null, title + " · " + (index + 1) + " / " + drills.length),
    bar(index+1, drills.length, "", "Exercise number"),
    el("form", { class: "panel study", onsubmit: submit },
      el("div", null, lina("measure"), el("small", null, groups[Math.floor(index / 5)]), el("h1", null, d.title)),
      el("p", null, d.question), hint,
      el("label", { for: "math-answer" }, "Your answer (" + d.unit + ")"),
      input, el("small", { id: "math-guide" }, d.unit === "%" ? "For 15%, enter 15." : "Enter a number without units."),
      check, feedback)));
}
