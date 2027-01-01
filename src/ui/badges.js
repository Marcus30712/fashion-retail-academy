import { serviceBadges } from "./service.js";
import { el, mount } from "./dom.js";
import { statusBar, tabBar, sectionTitle } from "./nav.js";
import { badgePanel } from "./home.js";
import { wallet } from "../reward/insights.js";
import { academyProgress } from "../pack/academy.js";
import { t, lang } from "../core/i18n.js";

export function render(root, app) {
  const ko = lang() === "ko";
  const { balance, owned } = wallet(app.save);
  const { count, total, rows } = academyProgress(app.save);
  mount(root, el("div", { class: "screen with-tabs awards-screen" },

    el("main", null, el("h1", null, t`배지`),
      statusBar(app.save, app.today()),
      sectionTitle("Rewards"),
      el("section", { class: "panel study" },
        el("h2", null, t`사용 가능 ${balance} XP`),
        el("p", null, ko ? "특별 학습 " + owned.size + "개 열림" : owned.size + " special insights unlocked"),
        el("button", { class: "btn ghost wide", onclick: () => app.show("advanced", {section:"insights"}) }, "Open special insights")),
      badgePanel(app),
      sectionTitle("Milestones"),
      app.retail ? serviceBadges(app.save) : null,
      el("section", { class: "panel study" },
        el("h2", null, ko ? "수료증" : "Certificates"),
        el("p", null, count + " / " + total + (ko ? " 레슨 · " : " core lessons · ") + rows.filter(r => r.count === r.total).length + " / " + rows.length + (ko ? " 단계" : " levels")),
        el("button", { class: "btn primary wide", onclick: () => app.show("academy", { back: "badges" }) }, ko ? "진도 및 수료증 보기" : "View progress & certificates"))),
    tabBar("badges", id => app.show(id))));
}
