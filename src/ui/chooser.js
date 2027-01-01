import { tabBar } from "./nav.js";
import { tools } from "./academy.js";
import { tracks, releasedLessons, courseGroups } from "../pack/tracks.js";
import { levels } from "../pack/roadmap.js";
// 회사 고르기: 회사 카드(이름·직무·한 줄 소개, 예시면 「예시」 표시)와 끝낸 레슨 수
import { el, mount, icon, bar } from "./dom.js";
import { t } from "../core/i18n.js";

function lessonCount(pack) {
  return pack.chapters.reduce((n, c) => n + c.lessons.length, 0);
}

function roadmap(choose) {
  return el("section", { class: "roadmap" },
    el("h2", null, t`정규 과정 안내`),
    el("p", { class: "muted" }, t`7개 레벨 · 48개 모듈 · 144개 레슨 중 ${releasedLessons}개 공개`),
    levels.map((level, i) => el("details", null,
      el("summary", null, el("small", null, "LEVEL " + (i + 1)), level.name),
      level.modules.map((m, index) => el("section", { class: "module" },
        el("h3", null, m.id + ". " + m.title),
        m.lessons.map((title, j) => el("p", null, m.id + "." + (j + 1) + "  " + title)),
        tracks[i] ? el("button", { type: "button", class: "btn primary wide", onclick: () => choose(tracks[i], index + 1) }, t`모듈 열기`)
          : el("small", { class: "muted" }, t`준비 중`))))));
}

export function render(root, app) {
  const current = app.pack();
  const academy = app.index.some(p => p.id === "foundations");
  const choose = (id, moduleId) => {
    app.commit({ ...app.save, currentPack: id });
    app.show("home");
    if (moduleId) root.querySelector(`[data-chapter="${moduleId}"]`)?.scrollIntoView({ block: "start" });
  };
  const card = (p) => {
    const active = current?.id === p.id;
    const done = [...new Set(app.progress(p.id).completed_lessons)].filter((id) => p.chapters.some((c) => c.lessons.some((l) => l.id === id))).length;
    return el("li", null, el("button", {
      type: "button", class: `pack-card${active ? " on" : ""}`, data: { pack: p.id }, "aria-current": active ? "true" : null,
      onclick: () => choose(p.id),
    },
    academy && active ? el("small", { class: "track" }, "Current course") : null,
    el("span", { class: "pack-name" }, el("b", null, p.name), p.example ? el("span", { class: "tag example" }, t`예시`) : null),
    p.role ? el("span", { class: "pack-role" }, p.role) : null,
    p.summary ? el("span", { class: "pack-summary" }, p.summary) : null,
    academy && bar(done, lessonCount(p), "picker-bar", p.name),
    el("span", { class: "pack-progress" }, t`끝낸 레슨 ${done}/${lessonCount(p)}`)));
  };
  const list = packs => el("ul", { class: "pack-list" }, packs.map(card));
  const groups = () => {
    const byId = new Map(app.index.map(p => [p.id, p]));
    const extra = app.index.filter(p => !courseGroups.some(g => g.ids.includes(p.id)));
    return [...courseGroups, { key: "other", label: "Other courses", ids: extra.map(p => p.id) }]
      .map(({ key, label, ids }) => {
        const packs = ids.map(id => byId.get(id)).filter(Boolean);
        if (!packs.length) return null;
        const active = ids.includes(current?.id);
        return el("details", { class: "course-group", data: { group: key }, open: active || (!current && key === "core") },
          el("summary", null, label, el("small", null, String(packs.length)),
            active && el("span", null, current.name)),
          list(packs));
      });
  };
  mount(root, el("div", { class: "screen chooser-screen" + (academy ? " with-tabs" : "") },
    el("header", { class: "top" },
      current ? el("button", { type: "button", class: "icon-btn", "aria-label": t`학습 길로`, onclick: () => app.back("home") }, icon("close")) : null,
      el("span", { class: "app-mark", "aria-hidden": "true" }, app.cfg.iconText),
      el("span", { class: "app-name" }, app.cfg.name)),
    el("main", null,
      el("h1", null, academy ? t`과정 선택` : t`회사 고르기`),
      el("p", { class: "muted" }, academy ? t`과정별로 진도를 저장하고 XP는 공유해요.` : t`연습할 회사를 골라요. 회사마다 진도가 따로 남아요.`),
      academy ? tools(app, "chooser") : null,
      academy ? groups() : list(app.index),
      academy ? roadmap(choose) : el("p", { class: "muted small-note" }, t`회사를 더하려면 회사 자료를 data/packs 폴더에 넣어요(README 참고).`)),
    academy ? tabBar("home", id => app.show(id), true) : null));
}
