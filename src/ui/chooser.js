import { tabBar } from "./nav.js";
import { tools } from "./academy.js";
import { tracks, moduleOffset } from "../pack/tracks.js";
import { catalog } from "../pack/catalog.js";
// 회사 고르기: 회사 카드(이름·직무·한 줄 소개, 예시면 「예시」 표시)와 끝낸 레슨 수
import { el, mount, icon, bar } from "./dom.js";
import { t } from "../core/i18n.js";

function roadmap(report, choose, current) {
  const quantity = (n, noun) => n + " " + noun + (n === 1 ? "" : "s");
  const course = ({ pack, done, total }, key) => {
    const active = pack.id === current?.id;
    const level = tracks.indexOf(pack.id) + 1;
    return el("details", { class: "map-course", data: { course: pack.id } },
      el("summary", { "aria-current": active ? "true" : null },
        level ? el("small", null, "LEVEL " + level) : null,
        pack.name, el("span", null, (active ? "Current course · " : "") + done + "/" + total + " completed")),
      pack.chapters.map(c => el("section", { class: "module" },
        el("h3", null, level ? moduleOffset(pack.id) + Number(c.id) + ". " + c.title : c.title),
        c.lessons.map(l => el("p", null, l.id + " · " + l.title)),
        el("button", { type: "button", class: "btn primary wide", onclick: () => choose(pack.id, c.id) },
          key === "bonus" || key === "other" ? "Open chapter" : "Open module"))));
  };
  return el("section", { class: "roadmap" },
    el("h2", null, "Curriculum"),
    el("p", { class: "muted" }, quantity(report.count, "course") + " · " + quantity(report.total, "lesson") + " available"),
    el("small", { class: "muted" }, [
      report.modules && quantity(report.modules, "module"),
      report.chapters && quantity(report.chapters, "chapter")
    ].filter(Boolean).join(" + ")),
    report.groups.map(g => el("details", { class: "map-group", data: { track: g.key } },
      el("summary", null, g.label,
        el("span", null, [quantity(g.courses.length, "course"), g.modules ? quantity(g.modules, "module") : quantity(g.chapters, "chapter"),
          g.done + "/" + g.total + " done"].join(" · ")),
        bar(g.done, g.total, "map-bar", g.label)),
      g.courses.map(row => course(row, g.key)))));
}

export function render(root, app) {
  const current = app.pack();
  const academy = app.index.some(p => p.id === "foundations");
  const report = catalog(app.index, app.save);
  const choose = (id, moduleId) => {
    app.commit({ ...app.save, currentPack: id });
    app.show("home");
    if (moduleId != null) {
      const chapter = [...root.querySelectorAll("[data-chapter]")].find(c => c.dataset.chapter === String(moduleId));
      if (chapter) {
        chapter.open = true;
        chapter.querySelector("summary")?.focus({ preventScroll: true });
        chapter.scrollIntoView({ block: "start" });
      }
    }
  };
  const card = ({ pack: p, done, total }) => {
    const active = current?.id === p.id;
    return el("li", null, el("button", {
      type: "button", class: `pack-card${active ? " on" : ""}`, data: { pack: p.id }, "aria-current": active ? "true" : null,
      onclick: () => choose(p.id),
    },
    academy && active ? el("small", { class: "track" }, "Current course") : null,
    el("span", { class: "pack-name" }, el("b", null, p.name), p.example ? el("span", { class: "tag example" }, t`예시`) : null),
    p.role ? el("span", { class: "pack-role" }, p.role) : null,
    p.summary ? el("span", { class: "pack-summary" }, p.summary) : null,
    academy && bar(done, total, "picker-bar", p.name),
    el("span", { class: "pack-progress" }, t`끝낸 레슨 ${done}/${total}`)));
  };
  const list = packs => el("ul", { class: "pack-list" }, packs.map(card));
  const groups = () => report.groups.map(({ key, label, courses }) => {
    const active = courses.some(row => row.pack.id === current?.id);
    return el("details", { class: "course-group", data: { group: key }, open: active || (!current && key === "core") },
      el("summary", null, label, el("small", null, String(courses.length)),
        active && el("span", null, current.name)),
      list(courses));
  });
  mount(root, el("div", { class: "screen chooser-screen" + (academy ? " with-tabs" : "") },
    el("header", { class: "top" },
      current ? el("button", { type: "button", class: "icon-btn", "aria-label": t`학습 길로`, onclick: () => app.back("home") }, icon("close")) : null,
      el("span", { class: "app-mark", "aria-hidden": "true" }, app.cfg.iconText),
      el("span", { class: "app-name" }, app.cfg.name)),
    el("main", null,
      el("h1", null, academy ? t`과정 선택` : t`회사 고르기`),
      el("p", { class: "muted" }, academy ? t`과정별로 진도를 저장하고 XP는 공유해요.` : t`연습할 회사를 골라요. 회사마다 진도가 따로 남아요.`),
      academy ? tools(app, "chooser") : null,
      academy ? groups() : list(report.groups.flatMap(g => g.courses)),
      academy ? roadmap(report, choose, current) : el("p", { class: "muted small-note" }, t`회사를 더하려면 회사 자료를 data/packs 폴더에 넣어요(README 참고).`)),
    academy ? tabBar("home", id => app.show(id), true) : null));
}
