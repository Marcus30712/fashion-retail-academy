import { servicePanel } from "./service.js";
import { visualLibrary } from "./visuals.js";
import { calculator } from "./calculator.js";
import { weekPanel } from "./week.js";
import { decisionPanel } from "./decisions.js";
import { studyPanel } from "./studies.js";
import { mathPanel } from "./math.js";
import { el, mount, dialog } from "./dom.js";
import { tabBar } from "./nav.js";
import { challenge } from "./shift.js";
import { cases, wallet } from "../reward/insights.js";
import { t, lang } from "../core/i18n.js";

export function render(root, app) {
  const ko = lang() === "ko";
  const { balance, owned } = wallet(app.save);
  const groups = [
    [ko ? "매장 응대" : "On the floor", ["fit", "care", "gift", "handoff", "queue"]],
    [ko ? "상품과 매출" : "Product & sales", ["stock", "margin", "returns", "size-mix", "display-test"]],
    [ko ? "관리자 실습" : "Manager practice", ["freight", "capacity", "pilot", "allocation", "pop-up"]]
  ];
  function activity([id, cost, title, prompt, explanation]) {
    const open = owned.has(id);
    const label = ko ? (open ? "다시 보기" : balance < cost ? (cost - balance) + " XP 부족" : cost + " XP로 열기") :
      open ? "Study again" : balance < cost ? "Need " + (cost - balance) + " more XP" : "Unlock · " + cost + " XP";
    async function study() {
      if (!open) {
        const yes = await dialog({ title, body: ko ? cost + " XP로 열까요? 레벨은 유지되며 이 기기에서 다시 볼 수 있어요." : "Spend " + cost + " XP for permanent access on this device? Your level stays the same.",
          buttons: [{ label: t`취소` }, { label: ko ? "열기" : "Unlock", kind: "primary", value: true }] });
        if (!yes) return;
        const current = wallet(app.save);
        if (!current.owned.has(id)) {
          if (current.balance < cost || !app.commit({ ...app.save, insights: [...current.owned, id] }, true)) return;
        }
        const y = window.scrollY;
        render(root, app);
        window.scrollTo(0, y);
        root.querySelector('[data-case="' + id + '"]').focus({ preventScroll: true });
      }
      while (await dialog({ title, body: prompt, buttons: [{ label: ko ? "닫기" : "Close" }, { label: ko ? "해설 보기" : "See answer", kind: "primary", value: true }] }))
        if (!await dialog({ title, body: explanation, buttons: [
          { label: t`문제로 돌아가기`, value: true },
          { label: ko ? "확인" : "Done", kind: "primary" }] })) break;
    }
    return el("button", { class: "btn ghost wide insight", data: { case: id }, onclick: study, disabled: !open && balance < cost },
      el("span", null, title), el("small", null, label));
  }
  mount(root, el("div", { class: "screen with-tabs" },
    el("main", null, el("h1", null, t`심화학습`),
      app.retail ? visualLibrary() : null,
      app.retail ? servicePanel(app) : null,
      calculator(),
      mathPanel(app),
      studyPanel(app),
      decisionPanel(app),
      weekPanel(app),
      el("button", { class: "btn ghost wide", onclick: () => app.show("academy", { back: "advanced", glossary: true }) }, ko ? "용어 사전" : "Glossary"),
      el("section", { class: "panel study insights-panel" },
        el("h2", null, ko ? "특별 학습" : "Special insights"),
        el("strong", null, t`사용 가능 ${balance} XP`),
        el("p", { class: "muted" }, ko ? "XP는 처음 열 때만 사용해요. 다시 볼 때는 무료이며 레벨은 그대로 유지돼요." : "Optional practice. Spend XP once and revisit anytime. Your level stays the same."),
        el("small", null, owned.size + " / " + cases.length + (ko ? "개 열림" : " unlocked")),
        groups.map(([label, ids]) => el("section", { class: "study" },
          el("h3", null, label), ids.map(id => activity(cases.find(c => c[0] === id)))))),

      el("h2", null, ko ? "매장 운영 시뮬레이션 · 무료" : "Store simulation · Free"), challenge(app)),
    tabBar("advanced", id => app.show(id))));
}
