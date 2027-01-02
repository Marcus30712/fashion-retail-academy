import {buyingLab} from "./buyingLab.js";
import { practiceSummary } from "./practiceProgress.js";
import { onlineStore } from "./onlineStore.js";
import { commerceMath, commerceStudies } from "../pack/commerce.js";
import { dictionary, workshop, inventory, workforce, manager } from "./store.js";
import { lina } from "./lina.js";
import { solved, drills } from "../pack/math.js";
import { completedCases, studies } from "../pack/studies.js";
import { decisions, history } from "../pack/decisions.js";
import { weeks, record } from "../pack/week.js";
import { visits, serviceReport } from "../pack/service.js";
import { servicePanel } from "./service.js";
import { visualLibrary } from "./visuals.js";
import { calculator } from "./calculator.js";
import { weekPanel } from "./week.js";
import { decisionPanel } from "./decisions.js";
import { studyPanel } from "./studies.js";
import { mathPanel } from "./math.js";
import { el, mount, dialog, icon } from "./dom.js";
import { tabBar } from "./nav.js";
import { challenge } from "./shift.js";
import { cases, wallet } from "../reward/insights.js";
import { t, lang } from "../core/i18n.js";

function insights(root, app) {
  const ko = lang() === "ko";
  const { balance, owned } = wallet(app.save);
  const groups = [
    [ko ? "매장 응대" : "On the floor", ["fit", "care", "gift", "handoff", "queue"]],
    [ko ? "상품과 매출" : "Product & sales", ["stock", "margin", "returns", "size-mix", "display-test"]],
    [ko ? "관리자 실습" : "Manager practice", ["freight", "capacity", "pilot", "allocation", "pop-up"]],
    ["Digital Commerce", ["pickup-risk", "returns-cost", "campaign-test"]]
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
        render(root, app, { section: "insights" });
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
  return el("section", { class: "panel study insights-panel" },
        el("h2", null, ko ? "특별 학습" : "Special insights"),
        el("strong", null, t`사용 가능 ${balance} XP`),
        el("p", { class: "muted" }, ko ? "XP는 처음 열 때만 사용해요. 다시 볼 때는 무료이며 레벨은 그대로 유지돼요." : "Optional practice. Spend XP once and revisit anytime. Your level stays the same."),
        el("small", null, owned.size + " / " + cases.length + (ko ? "개 열림" : " unlocked")),
        groups.map(([label, ids]) => el("section", { class: "study" },
          el("h3", null, label), ids.map(id => activity(cases.find(c => c[0] === id))))));
}

function directory(app, filter = {}) {
  const runs = history(app.save);
  const { balance, owned } = wallet(app.save);
  const link = (id, glyph, title, meta) => el("button", {
    type: "button", class: "practice-link", data: { activity: id },
    onclick: () => id === "glossary" ? app.show("academy", { back: "advanced", glossary: true })
      : app.show("advanced", {section:id})
  }, el("span", {class:"practice-icon"}, icon(glyph)), el("strong", null, title),
    el("small", null, meta), el("span", {"aria-hidden":"true"}, "›"));
  const group = (heading, ...links) => el("section", {class:"practice-group"},
    el("h2", null, heading), el("div", {class:"practice-list"}, links));
  const groups = [
    group("Everyday practice",
      app.retail && link("service","chat","Customer service",serviceReport(app.save).completed + " / " + visits.length),
      link("math","star","Retail Math",solved(app.save).length + " / " + drills.length),
      link("studies","book","Case Studies",completedCases(app.save).length + " / " + studies.length)),
    app.retail && group("Digital Commerce",
      link("onlineStore","hanger","Online Store Simulator","Practice"),
      link("commerceMath","star",commerceMath.title,commerceMath.solved(app.save).length + " / " + commerceMath.drills.length),
      link("commerceCases","book",commerceStudies.title,commerceStudies.completedCases(app.save).length + " / " + commerceStudies.studies.length)),
    app.retail && group("Management labs",
      link("workshop","book","P&L Workshop","10 exercises"),
      link("inventory","hanger","Inventory & Buying","12 decisions"),
      link("workforce","chat","Workforce Planning","12 decisions")),
    group("Simulations",
      app.retail && link("buyingLab","hanger","Seasonal Buying Lab","5 steps"),
      app.retail && link("manager","star","Store Manager","4 weeks"),
      link("decisions","path","Decision Making",decisions.filter(d => runs[d.id]?.length === 2).length + " / " + decisions.length),
      link("week","review","Business Simulation",weeks.filter(w => record(app.save,w).report.length).length + " / " + weeks.length),
      link("shift","hanger","Harbor Hall","5 shifts")),
    group("Reference tools",
      app.retail && link("dictionary","book","Formula Dictionary","31 formulas"),
      app.retail && link("visuals","play","Visual guides",""),
      link("calculator","gear","Retail Calculator",""),
      link("glossary","book","Glossary","")),
    group("Optional · Use XP", link("insights","chest","Special insights",balance + " XP"))
  ].filter(Boolean);
  groups.at(-1).append(el("small", {class:"muted"}, owned.size + " of " + cases.length + " unlocked · Revisit for free"));
  const search = el("input",{id:"practice-search",type:"search",placeholder:"Find practice","aria-label":"Find practice"});
  const category = el("select",{id:"practice-category","aria-label":"Practice category"},
    el("option",{value:""},"All topics"),groups.map(g=>el("option",null,g.querySelector("h2").textContent)));
  const empty = el("div",{class:"panel study",role:"status"},"No matching activities.",
    el("button",{class:"btn ghost",type:"button",onclick:()=>{
      search.value=category.value="";
      apply();
      search.focus();
    }},"Clear filters"));
  const keywords={buyingLab:"omnichannel stock returns inventory margin capstone profit",onlineStore:"ecommerce pricing ads inventory stock profit",commerceMath:"ecommerce ctr cpc cvr cpa cac roas aov conversion ads returns pickup calculations",
    commerceCases:"ecommerce case studies shipping stock returns checkout pricing ads creator clearance",workshop:"profit loss costs",math:"numbers calculations",inventory:"stock orders",
    workforce:"staff hours schedule",manager:"store management",visuals:"diagrams charts vmd",
    glossary:"terms definitions",service:"customers returns",insights:"rewards"};
  const summary = app.retail ? practiceSummary(app) : null;
  function apply(){
    if (summary) summary.hidden=!!(search.value.trim() || category.value);
    const words=search.value.toLowerCase().trim().split(/\s+/);
    for(const group of groups){
      const name=group.querySelector("h2").textContent;
      for(const link of group.querySelectorAll(".practice-link")){
        const text=[name,link.querySelector("strong").textContent,keywords[link.dataset.activity]].join(" ").toLowerCase();
        link.hidden=!words.every(word=>text.includes(word));
      }
      group.hidden=Boolean(category.value && category.value!==name)||!group.querySelector(".practice-link:not([hidden])");
    }
    empty.hidden=groups.some(g=>!g.hidden);
  }
  search.value=filter.query||"";
  category.value=filter.category||"";
  search.oninput=category.onchange=apply;
  apply();
  return [el("header",{class:"practice-title"},el("h1",null,t`심화학습`),lina("present")),
    summary, el("div",{class:"practice-filters"},search,category),empty,...groups];
}

export function render(root, app, {section,filter,resume} = {}) {
  const panels = { buyingLab, onlineStore: a => onlineStore(a,resume), dictionary, workshop, inventory, workforce, manager,
    commerceMath: a => mathPanel(a, true), commerceCases: a => studyPanel(a, true),
    service: servicePanel, math: mathPanel, studies: studyPanel, decisions: decisionPanel,
    week: weekPanel, shift: challenge, calculator, visuals: visualLibrary,
    insights: () => insights(root, app)
  };
  const panel = Object.hasOwn(panels,section) ? panels[section](app) : null;
  if (panel?.tagName === "DETAILS") panel.open = true;
  mount(root, el("div", {class:"screen with-tabs practice-screen"},
    el("main", null, panel ? [
      el("button", {type:"button", class:"btn ghost practice-back", onclick: () => {
        app.back("advanced");
        root.querySelector('[data-activity="' + section + '"]')?.focus({preventScroll:true});
      }}, "← Advanced"),
      section === "shift" ? el("h1", null, "Harbor Hall") : null,
      panel
    ] : directory(app,filter)),
    tabBar("advanced", id => app.show(id), Boolean(panel))));
}
