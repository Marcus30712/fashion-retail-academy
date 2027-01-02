import {visibleBadges} from "../reward/profile.js";
import {courseCheck} from "./finals.js";
import { list as reviewList } from "./mistakes.js";
import { studyMinutes } from "../pack/academy.js";
import { dailyTip } from "./welcome.js";
import { challenge } from "./shift.js";
import { hasLina, moduleOffset } from "../pack/tracks.js";
import { lina } from "./lina.js";
// 홈(학습 길): 상태 줄, 지금 할 레슨, 오늘 복습, 오늘의 퀘스트, 장·레슨 목록(잠금·새 내용 점), 배지
import { el, mount, icon, bar, dialog, toast } from "./dom.js";
import { statusBar, tabBar } from "./nav.js";
import { curriculum, nextLesson } from "../pack/curriculum.js";
import { dueToday } from "../lesson/review.js";
import { QUESTS, CHEST_XP } from "../reward/quests.js";
import { BADGES } from "../reward/badges.js";
import { t, tx } from "../core/i18n.js";

function header(app, pack) {
  const many = app.index.length > 1;
  const name = [el("b", null, pack.name), pack.example ? el("span", { class: "tag example" }, t`예시`) : null];
  return el("header", { class: "top" },
    el("span", { class: "app-mark", "aria-hidden": "true" }, app.cfg.iconText),
    many
      ? el("button", { type: "button", class: "pack-chip", id: "pack-chip", "aria-label": t`회사 바꾸기: ${pack.name}`, onclick: () => app.show("chooser") },
        name, icon("swap"))
      : el("span", { class: "pack-chip static", id: "pack-chip" }, name));
}

function nowPanel(app, pack, curId) {
  const prog = app.progress(pack.id);
  const lessons = pack.chapters.flatMap((c) => c.lessons);
  const count = lessons.filter((l) => prog.completed_lessons.includes(l.id)).length;
  const label = t`끝낸 레슨 ${count}/${lessons.length}`;
  const head = el("div", { class: "course-progress" },
    el("h2", { class: "sr" }, t`지금 할 레슨`), el("span", null, label), el("b", null, Math.round(100 * count / (lessons.length || 1)) + "%"), bar(count, lessons.length, "course-bar", label));
  if (!curId) {
    const all = pack.chapters.every((c) => c.lessons.every((l) => prog.completed_lessons.includes(l.id)));
    return el("section", { class: "panel now-panel" }, head,
      all && hasLina(pack.id) ? lina("joy", app.save) : null,
      el("p", null, all ? t`모든 레슨을 끝냈어요. 복습하거나 레슨을 다시 풀어 봐요.` : t`열린 레슨이 없어요.`));
  }
  const ch = pack.chapters.find((c) => c.lessons.some((l) => l.id === curId));
  const l = ch.lessons.find((x) => x.id === curId);
  return el("section", { class: "panel now-panel" }, head,
    hasLina(pack.id) ? [
      lina(count ? "present" : "wave", app.save),
      !app.retail && el("p", { class: "lina-intro" }, count ? t`리나와 이어서 학습해요` : t`안녕하세요, 리나예요!`),
    ] : null,
    el("p", { class: "now-ch" }, moduleOffset(pack.id) ? t`모듈 ${ch.id + moduleOffset(pack.id)} · ${ch.title}` : t`${ch.id}장 · ${ch.title}`),
    el("p", { class: "now-title" }, l.title),
    app.retail ? el("small", { class: "study-time" }, "About " + studyMinutes(l) + " min · " + l.itemCount + " questions" + (l.speakCount ? " + speaking" : "")) : null,
    l.goal && (app.retail
      ? el("details",{class:"lesson-goal"},el("summary",null,"Lesson goal"),el("p",{class:"muted"},l.goal))
      : el("p",{class:"muted"},l.goal)),
    el("button", { type: "button", class: "btn primary wide", id: "now-start", onclick: () => app.show("lesson", { lessonId: curId }) },
      icon("play"), prog.completed_lessons.length ? t`이어서 하기` : t`첫 레슨 시작`));
}

function reviewPanel(app, pack) {
  const queue = app.progress(pack.id).review;
  if (!queue.length) return null;
  const n = dueToday(queue, app.today()).length;
  return el("section", { class: "panel review-panel" },
    el("div", null,
      el("h2", null, n ? t`오늘 복습 ${n}장` : t`오늘은 복습할 카드가 없어요`),
      el("p", { class: "muted" }, n ? t`어제 다 말하지 못한 말해 보기 카드예요` : t`복습 대기 ${queue.length}장 · 날짜가 되면 여기에 떠요`)),
    n ? el("button", { type: "button", class: "btn sun", id: "review-start", onclick: () => app.show("review") }, icon("review"), t`복습하기`) : null);
}

function questPanel(app) {
  const q = app.save.quests;
  const rows = (q.ids || []).map((id) => {
    const def = QUESTS.find((x) => x.id === id);
    if (!def) return null;
    const p = Math.min(def.goal, Math.max(0, (q.progress || {})[id] || 0));
    const done = (q.done || []).includes(id);
    const name = tx(`quest.${id}.name`, def.name);
    return el("li", { class: `quest${done ? " done" : ""}` },
      el("span", { class: "q-ic" }, icon(done ? "check" : "star")),
      el("div", { class: "q-main" }, el("span", { class: "q-name" }, name), bar(p, def.goal, "q-bar", name)),
      el("span", { class: "q-num" }, `${p}/${def.goal}`),
      el("span", { class: "q-reward" }, `+${def.reward}`));
  });
  return el("section", { class: "panel quests" },
    el("h2", null, t`오늘의 퀘스트`),
    el("ul", { class: "quest-list" }, rows),
    el("p", { class: `chest${q.chest ? " open" : ""}` }, icon("chest"),
      el("span", null, q.chest ? t`보너스 상자를 열었어요 (+${CHEST_XP} XP)` : t`3개를 모두 끝내면 보너스 +${CHEST_XP} XP`)));
}

function lessonRow(app, l, chapterLocked) {
  const stateText = { done: t`완료`, current: t`지금`, open: t`열림`, locked: t`잠김` }[l.status];
  const glyph = l.status === "locked" ? icon("lock") : l.status === "done" ? icon("check") : icon("play");
  return el("li", null, el("button", {
    type: "button", class: `lesson-row ${l.status}`, data: { lesson: l.id, status: l.status },
    "aria-label": `${l.id} ${l.title}, ${stateText}${l.isNew ? `, ${t`새 내용 있음`}` : ""}`,
    onclick: async () => {
      if (l.status === "locked") {
        const gate = moduleOffset(app.pack().id) ? t`모듈 ${moduleOffset(app.pack().id) + 1}을 끝내면 열려요.` : t`1장을 끝내면 열려요.`;
        toast(chapterLocked ? gate : t`앞 레슨을 끝내면 열려요.`);
        return;
      }
      if (l.status === "done") {
        const ok = await dialog({
          title: t`${l.id} ${l.title} 다시 하기`,
          body: el("p", null, t`끝낸 레슨도 다시 풀 수 있어요. 다시 하기는 XP를 조금 받아요.`),
          buttons: [{ label: t`그만두기`, value: false }, { label: t`다시 풀기`, value: true, kind: "primary" }],
        });
        if (!ok) return;
      }
      app.show("lesson", { lessonId: l.id });
    },
  },
  el("span", { class: "row-ic" }, glyph),
  el("span", { class: "row-main" }, el("span", { class: "row-id" }, l.id), el("span", { class: "row-title" }, l.title)),
  l.isNew ? el("span", { class: "new-dot" }, t`새 내용`) : null,
  l.status === "current" ? el("span", { class: "tag now" }, t`지금`) : null));
}

function chapterList(app, pack, curId) {
  const prog = app.progress(pack.id);
  const chapters = curriculum({ chapters: pack.chapters, completed: prog.completed_lessons, currentId: curId, seenUpdates: prog.seen_updates });
  return chapters.map((c, ci) => {
    const allLocked = c.lessons.length > 0 && c.lessons.every((l) => l.status === "locked");
    const heading =
      el("h2", { class: "chapter-title" },
        el("span", { class: "ch-no" }, moduleOffset(pack.id) ? t`모듈 ${c.id + moduleOffset(pack.id)}` : t`${c.id}장`), el("span", { class: "ch-name" }, c.title),
        el("span", { class: "ch-count" }, `${c.done}/${c.total}`));
    const body =
      c.lessons.length
        ? el("ol", { class: "lesson-list" }, c.lessons.map((l) => lessonRow(app, l, ci > 0 && allLocked)))
        : el("p", { class: "muted ch-error" }, t`이 장을 불러오지 못했어요.`);
    const attrs = { class:"panel chapter", data:{chapter:c.id} };
    if (!app.retail) return el("section",attrs,heading,body);
    const open = !c.lessons.length || c.lessons.some(l=>l.id===curId || l.isNew);
    const bridge = pack.id === "foundations" && ci === 0 && app.index.some(p => p.id === "ec-foundations")
      ? el("details", { class: "review-notes digital-bridge" },
          el("summary", null, "Optional · Is store pickup an online sale?"),
          el("p", null, "Jo orders the blue tee online and collects it at the counter. Count one online order. The store handles the handoff."),
          el("button", { type: "button", class: "btn ghost wide", onclick: () => {
            app.commit({ ...app.save, currentPack: "ec-foundations" });
            app.show("home");
          } }, "Explore E-Commerce Foundations"))
      : null;
    return el("details",{...attrs,open},el("summary",null,heading),body,bridge);
  });
}

export function badgePanel(app) {
  const have = app.retail ? visibleBadges(app.index,app.save) : new Set(app.save.badges);
  return el("section", { class: "panel badges" },
    el("h2", null, app.retail ? "Learning badges · " + have.size + " / " + BADGES.length : t`배지 ${have.size}/${BADGES.length}`),
    el("ul", { class: "badge-list" }, BADGES.map((b) => el("li", { class: `badge${have.has(b.id) ? " got" : ""}`, title: tx(`badge.${b.id}.desc`, b.desc) },
      icon("badge"), el("span", null, tx(`badge.${b.id}.name`, b.name)),
      el("span", { class: "sr" }, have.has(b.id) ? t`받음` : t`아직`)))),
    app.retail && el("details",{class:"review-notes"},el("summary",null,"Badge requirements"),
      BADGES.map(b=>el("p",null,el("strong",null,tx("badge."+b.id+".name",b.name)),
        have.has(b.id)?" · Earned · ":" · ",tx("badge."+b.id+".desc",b.desc)))));
}

function learningTools(app, pack) {
  const missed = reviewList(app).filter(m => m.due && m.due <= app.today());
  const queue = app.progress(pack.id).review;
  const speaking = dueToday(queue, app.today()).length;
  const practice = app.progress(pack.id).completed_lessons.length > 0;
  const glossary = () => app.show("academy", {back:"home", glossary:true});
  const action = (label, onclick, id) => el("button", {type:"button", class:"btn ghost wide", id, onclick}, label);
  return [
    speaking || missed.length ? el("section", {class:"panel study due-today"},
      el("h2",null,"Due today"),
      speaking ? action("Speaking practice · " + speaking, () => app.show("review"), "review-start") : null,
      missed.length ? action("Practice missed questions", () => app.show("mistakes", {queue:missed})) : null) : null,
    el("details", {class:"home-extra"},
      el("summary",null,"Study tools & progress"),
      el("div", {class:"study tools-body"},
        statusBar(app.save,app.today()),
        action("Search & bookmarks", () => app.show("library"), "library-open"),
        el("div", {class:"academy-tools"},
          action("My progress", () => app.show("academy", {back:"home"}), "dashboard"),
          action("Glossary", glossary, "glossary")),
        action("Mistake notebook", () => app.show("mistakes"),"open-notebook"),
        queue.length > speaking ? el("small", {class:"muted"}, "Upcoming speaking cards · " + (queue.length-speaking)) : null,
        el("details",null,el("summary",null,"Daily quests"), questPanel(app)),
        el("details",null,el("summary",null,"Lina’s next step & daily tip"),
          el("section",{class:"panel daily"}, lina(missed.length ? "think" : practice && !speaking ? "measure" : "present"),
            el("p",null, missed.length ? "Revisit " + missed[0].topic + " in your mistake notebook."
              : speaking ? "Practice today’s speaking cards before your next lesson."
              : practice ? "Try a short Retail Math exercise." : "Compare Retail and Wholesale in the glossary."),
            el("h2",null,t`오늘의 리테일 팁`), el("p",null,dailyTip(app.today())),
            !speaking && !missed.length && practice ? action(t`추천 실습 보기`, () => app.show("advanced", {section:"math"})) : null))))
  ];
}

export function render(root, app) {
  const pack = app.pack();
  const prog = app.progress(pack.id);
  const curId = nextLesson(pack.chapters, prog.completed_lessons);
  mount(root, el("div", { class: "screen home-screen with-tabs" },
    app.retail ? el("h1", { class: "academy-name" }, app.cfg.shortName) : null,
    header(app, pack),
    !app.retail && statusBar(app.save, app.today()),
    el("main", null,
      !app.retail && el("h1", { class: "sr" }, t`학습 길`),
      nowPanel(app, pack, curId),
      app.retail ? learningTools(app, pack) : [reviewPanel(app, pack), questPanel(app)],
      app.retail ? el("div", {class:"roadmap-heading"},
        el("h2", {class:"path-heading"}, t`학습 로드맵`),
        el("button", {type:"button", onclick:()=>app.show("chooser")}, t`과정 목록`, " ›")) : null,
      pack.id === "simulation" ? challenge(app) : null,
      chapterList(app, pack, curId), app.retail && courseCheck(pack)),
    tabBar("home", id => id === "home" ? window.scrollTo(0, 0) : app.show(id), true)));
}
