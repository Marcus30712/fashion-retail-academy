import { commerceStudies } from "../pack/commerce.js";
import { brandStudies } from "./brands.js";
import { studies, topics, completedCases } from "../pack/studies.js";
import { el, mount, bar } from "./dom.js";
import { lina } from "./lina.js";
import { lang } from "../core/i18n.js";

const button = (label, onclick, primary = false) => el("button", {
  type: "button", class: "btn wide " + (primary ? "primary" : "ghost"), onclick
}, label);

const standard = { studies, topics, completedCases, title: "Case Studies", key: "caseStudies" };

export function studyPanel(app, commerce = false) {
  const { studies, topics, completedCases, title } = commerce ? commerceStudies : standard;
  const done = completedCases(app.save);
  const first = studies.findIndex(s => !done.includes(s.id));
  const ko = lang() === "ko";
  const open = index => app.show("studies", { commerce, index });
  return el("section", { class: "panel study case-cover" },
    el("div", null, lina("present"), el("small", null, ko ? "무료 매장 실습" : "FREE PRACTICE"),
      el("h2", null, title), el("b", null, done.length + " / " + studies.length, ko ? " 완료" : " solved")),
    bar(done.length, studies.length, "", title),
    commerce ? null : brandStudies(),
    button(ko ? (first < 0 ? "다시 풀기" : done.length ? "이어서 풀기" : "사례 학습 시작") :
      (first < 0 ? "Practice again" : done.length ? "Continue cases" : "Start case studies"), () => open(Math.max(0, first)), true),
    el("details", null, el("summary", null, ko ? "사례 선택" : "Choose a case"),
      topics.map((topic, group) => el("section", null, el("h3", null, topic),
        studies.slice(group*5, group*5+5).map((s, i) => button(
          (done.includes(s.id) ? "✓ " : "") + (group*5+i+1) + ". " + s.title, () => open(group*5+i)))))));
}

export function render(root, app, { index = 0, commerce = false }) {
  const { studies, topics, completedCases, title, key } = commerce ? commerceStudies : standard;
  const study = studies[index];
  const back = () => app.back("advanced");
  const response = el("section", { class: "case-response study", tabindex: "-1", "aria-live": "polite", hidden: true });
  const choices = study.options.map(([text], i) => button([
    el("b", null, "ABC"[i]), el("span", null, text)
  ], () => decide(i)));

  function decide(i) {
    const correct = i === study.answer;
    const done = completedCases(app.save);
    let saved = true;
    if (correct && !done.includes(study.id)) {
      done.push(study.id);
      saved = app.commit({ ...app.save, [key]: done }, true);
    }
    choices.forEach((choice, n) => {
      choice.disabled = true;
      if (n === i) choice.classList.add("chosen");
    });
    const retry = () => {
      choices.forEach(choice => {
        choice.disabled = false;
        choice.classList.remove("chosen");
      });
      response.hidden = true;
      choices[0].focus();
    };
    const remaining = studies.findIndex((_, offset) =>
      !done.includes(studies[(index + offset + 1) % studies.length].id));
    const next = remaining < 0 ? index + 1 : (index + remaining + 1) % studies.length;
    response.hidden = false;
    mount(response,
      el("div", null, lina(correct ? "praise" : "think"),
        el("h2", null, correct ? "Good decision" : "Consider the trade-off"),
        el("p", null, study.options[i][1])),
      saved ? null : el("p", null, "This result could not be saved."),
      correct ? el("details", null, el("summary", null, "Compare the other options"),
        study.options.map(([, why], n) => n !== i ? el("p", null, el("b", null, "ABC"[n] + " · "), why) : null)) : null,
      !correct ? button("Try again", retry, true) :
        next < studies.length ? button("Next case", () => app.show("studies", { commerce, index: next }), true)
          : button("Back to Advanced", back, true));
    response.focus({ preventScroll: true });
    response.scrollIntoView({ block: "nearest" });
  }
  mount(root, el("main", { class: "screen study math-screen case-screen" },
    button("← Advanced", back),
    el("strong", null, title + " · " + (index + 1) + " / " + studies.length),
    bar(index+1, studies.length, "", "Case number"),
    el("section", { class: "panel study" },
      el("div", null, lina("notes"), el("small", null, topics[Math.floor(index / 5)]), el("h1", null, study.title)),
      el("p", null, study.brief), el("small", null, "Fictional store · Choose the best response")),
    el("div", { class: "case-options study" }, choices), response));
}
