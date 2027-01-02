import { studyPath, correction, clue } from "../pack/coaching.js";
import { bookmark } from "./library.js";
import { lessonGuide } from "./visuals.js";
import {example,walkthrough} from "./beginner.js";
import { annotated, termButtons } from "./terms.js";
import { moduleAward, studyMinutes } from "../pack/academy.js";
import { recordMiss } from "../lesson/mistakes.js";
import { hasLina, tracks, digitalTracks } from "../pack/tracks.js";
import { lina } from "./lina.js";
// 레슨 화면: 설명 카드(출처 줄) → 문제(종류별) → 해설·「근거 보기」 → 틀린 문제 다시 → 말해 보기 → 끝.
// 진행 순서는 lesson/lessonflow.js 상태 기계가 정하고, 이 파일은 그리기만 한다.
import { el, mount, icon, bar, dialog } from "./dom.js";
import { renderItem, answerNode } from "./items.js";
import { renderSpeak } from "./speak.js";
import { srcLine, sourceButton } from "./sourceview.js";
import { current, nextCard, answer, rateSpeak, summary } from "../lesson/lessonflow.js";
import { newSession, touchResult, finishInfo } from "../lesson/session.js";
import { judge } from "../lesson/judge.js";
import { newSeed } from "../core/shuffle.js";
import { finishLesson } from "../reward/finish.js";
import { lessonChapter } from "../appstate.js";
import { t } from "../core/i18n.js";

// 결과가 뜬 뒤 「계속」을 막아 두는 시간(두 번 누름 막기)
const NEXT_GUARD_MS = 350;

/** 불러오는 중 / 불러오지 못함 화면 */
export function waitScreen(root, app, error, retry) {
  mount(root, el("div", { class: "screen wait-screen", "aria-busy": error ? "false" : "true" },
    el("main", { role: "status", "aria-live": "polite" },
      error
        ? [el("h1", null, t`불러오지 못했어요`), el("p", { class: "muted" }, t`인터넷 연결을 확인하고 다시 시도해 주세요. 지금까지의 진도는 그대로예요.`),
          el("div", { class: "btn-row" },
            el("button", { type: "button", class: "btn ghost", onclick: () => app.show("home") }, t`학습 길로`),
            el("button", { type: "button", class: "btn primary", id: "retry", onclick: retry }, t`다시 시도`))]
        : el("p", { class: "muted center" }, t`레슨을 펼치는 중…`))));
}

export function notesButton(pack, lesson) {
  if (!hasLina(pack.id)) return null;
  return el("button", { type: "button", class: "study-notes", onclick: () => dialog({
    cls: "notes-dialog", title: lesson.title,
    body: lesson.cards.map((card, i) => el("section", null,
      el("strong", null, t`설명 ${i + 1}/${lesson.cards.length}`), el("p", null, card.say))),
    buttons: [{ label: t`문제로 돌아가기`, kind: "primary", value: true }],
  }) }, icon("book"), t`레슨 설명 다시 보기`);
}

function previousNote(pack,id) {
  const lessons=pack.chapters.flatMap(c=>c.lessons);
  return lessons[lessons.findIndex(l=>l.id===id)-1];
}

function firstTip(id) {
  return ({
    "ec-foundations":"Think of your last online order. Who sold the item and who delivered it?",
    "ec-operations":"Pick one shirt. Each size and color combination needs its own stock code.",
    "ec-growth":"Separate visits from purchases. One shopper may visit several times.",
    "ec-omnichannel":"Imagine buying online and collecting in a shop. Which details must travel with the order?",
    "store-floor":"Ask where the shopper will wear the jacket before suggesting a style."
  })[id] || "Think of a gift you bought. Who paid for it and who used it?";
}

function reviewConcept(lesson,item) {
  return el("button",{type:"button",class:"btn ghost wide concept-review",onclick:()=>dialog({
    cls:"notes-dialog",title:item.concept || lesson.title,
    body:[el("strong",null,"Lina’s recap"),el("ul",null,lesson.summary.map(line=>el("li",null,line))),
      lesson.cards.map((card,i)=>el("details",{class:"review-notes"},
        el("summary",null,"Note "+(i+1)),el("p",null,card.say)))],
    buttons:[{label:"Back to my answer",kind:"primary"}]
  })},"Review this concept");
}

let renderToken = 0;

export function render(root, app, params = {}) {
  const pack = app.pack();
  const ch = lessonChapter(pack, params.lessonId);
  const token = ++renderToken;
  const attempt = async () => {
    waitScreen(root, app, false);
    const r = ch ? await app.loadChapter(pack, ch.id) : { ok: false };
    if (token !== renderToken || app.screen !== "lesson") return; // 그사이 다른 화면으로 갔음
    const lesson = r.ok ? r.chapter.lessons.find((l) => l.id === params.lessonId) : null;
    if (!lesson) { waitScreen(root, app, true, attempt); return; }
    run(root, app, pack, lesson);
  };
  attempt();
}

function run(root, app, pack, lesson) {
  const S = newSession(lesson);
  const character = (pose) => hasLina(pack.id) ? lina(pose, app.save) : null;
  const seed = newSeed();
  const progress = el("div", { class: "lesson-progress" });
  const body = el("main", { class: "lesson-body" });
  const foot = el("footer", { class: "lesson-foot" });
  const result = el("section", { class: "result", role: "status", "aria-live": "polite", hidden: true });
  const quit = async () => {
    const ok = await dialog({
      title: t`레슨을 그만둘까요?`,
      body: [character("rest"), el("p", null, t`지금 레슨의 진행은 남지 않아요.`)],
      buttons: [{ label: t`계속하기`, value: false, kind: "primary" }, { label: t`그만두기`, value: true }],
    });
    if (ok) app.back("home");
  };
  mount(root, el("div", { class: "screen lesson-screen" },
    el("header", { class: "lesson-top" },
      el("button", { type: "button", class: "icon-btn", id: "quit", "aria-label": t`레슨 나가기`, onclick: quit }, icon("close")),
      progress,
      app.retail ? bookmark(app, pack.id + ":" + lesson.id, lesson.title) : null,
      el("span", { class: "lesson-tag" }, lesson.id)),
    body, foot, result));

  const footButton = (label, kind, onclick, id = "next", disabled = false) => {
    const b = el("button", { type: "button", class: `btn ${kind} wide`, id, onclick, disabled });
    b.append(label);
    foot.replaceChildren(b);
    return b;
  };

  function step() {
    progress.replaceChildren(bar(Math.round(summary(S.flow).progress * 100), 100, "lp-bar", t`레슨 진행`));
    result.hidden = true;
    result.replaceChildren();
    const cur = current(S.flow, lesson);
    window.scrollTo(0, 0);
    if (cur.phase === "done") return finish();
    if (cur.phase === "cards") return showCard(cur);
    if (cur.phase === "speak") return showSpeak(cur);
    return showItem(cur);
  }

  function showCard(cur) {
    const first = cur.index === 0;
    const path = first && tracks.includes(pack.id) && studyPath(app.index, lesson.id);
    const prior = first && hasLina(pack.id) && (path?.previous || previousNote(pack,lesson.id));
    const classicPose = ["2-1", "4-1"].includes(lesson.id) ? "tag" : "notes";
    const pose = classicPose;
    mount(body, el("article", { class: "card-view" },
      first && lesson.goal ? el("p", { class: "goal-line" }, icon("book"), el("span", null, t`목표: ${lesson.goal}`)) : null,
      first ? character(pose) : null,
      el("h1", { class: "lesson-title" }, lesson.title),
      el("p", { class: "card-count" }, t`설명 ${cur.index + 1}/${lesson.cards.length}`,
        first && app.retail ? " · About " + studyMinutes(lessonChapter(pack, lesson.id).lessons.find(l => l.id === lesson.id)) + " min" : null),
      first && hasLina(pack.id) ? el("details",{class:"review-notes prep-note study-path"},
        el("summary",null,"Before you start"),
        el("p",null,prior ? "Recall "+prior.id+" · "+prior.title : "No previous lesson required."),
        el("p",null,"Lina · ", prior?.summary?.[0] || prior?.goal || firstTip(pack.id)),
        path?.next ? el("p",null,"Next · "+path.next.id+" "+path.next.title) : null) : null,
      el("div", { class: "say" }, el("p", null, hasLina(pack.id) ? annotated(lesson,cur.card.say) : cur.card.say)),
      path ? example(lesson) : null,
      first ? lessonGuide(pack.id, lesson.id) : null,
      hasLina(pack.id) ? termButtons(lesson, cur.card.say) : null,
      srcLine(pack, cur.card.src),
      app.retail && !first ? el("details", { class: "review-notes previous-notes" },
        el("summary", null, "Previous notes"),
        lesson.cards.slice(0, cur.index).map((card, i) => el("section", null,
          el("strong", null, "Note " + (i + 1)), el("p", null, annotated(lesson,card.say))))) : null));
    footButton(t`다음`, "primary", () => { S.flow = nextCard(S.flow); step(); });
  }

  function showItem(cur) {
    const it = cur.item;
    let check = null;
    let ready = false;
    const view = renderItem(it, seed + cur.index, (r) => { ready = r; if (check) check.disabled = !r; });
    const q = it.type === "best" ? (it.q || t`고객에게 가장 좋은 안내는 무엇일까요?`) : it.q;
    mount(body, el("article", { class: "item-view", data: { index: cur.index, type: it.type } },
      character(/[0-9].*[%$]|[$][0-9]|calculate|how many|how much/i.test(q) ? "measure" : "think"),
      cur.retry ? el("p", { class: "tag retry" }, icon("review"), t`다시 한 번`) : null,
      el("h1", { class: "q" }, q),
      (tracks.includes(pack.id) && (cur.retry || pack.id === "foundations")) || digitalTracks.includes(pack.id) ?
        el("details",{class:"review-notes guided-hint",open:cur.retry || lesson.id.startsWith("1-")},
          el("summary",null,cur.retry ? "Review before retrying" : "Need a clue?"),
          el("p",null,clue(it))) : null,
      view.node), notesButton(pack, lesson));
    check = footButton(t`확인`, "primary", () => {
      const ok = judge(it, view.response());
      if (!ok && app.retail && !cur.retry) app.commit(recordMiss(app.save, pack.id, lesson.id, cur.index, it, app.today()));
      view.lock();
      const { combo } = touchResult(S, cur, ok, false);
      app.sound.play(ok ? (combo ? "combo" : "correct") : "wrong");
      showResult(cur, ok, view.response());
    }, "check", !ready);
  }

  function showResult(cur, ok, response) {
    const it = cur.item;
    foot.replaceChildren();
    result.replaceChildren(
      el("div", { class: `result-in ${ok ? "ok" : "bad"}` },
        character(ok ? "praise" : "think"),
        el("p", { class: "result-head" }, icon(ok ? "check" : "cross"), el("b", null, ok ? t`정답이에요!` : t`아쉬워요`)),
        ok ? null : answerNode(it),
        !ok && (tracks.includes(pack.id) || digitalTracks.includes(pack.id)) ? el("p", {class:"coach-tip"}, "Lina · ", correction(lesson, it, response)) : null,
        it.explain ? el("p", { class: "result-explain" }, hasLina(pack.id) ? annotated(lesson,it.explain) : it.explain) : null,
        !ok && hasLina(pack.id) ? reviewConcept(lesson,it) : null,
        (tracks.includes(pack.id) || digitalTracks.includes(pack.id)) ? walkthrough(lesson,it) : null,
        el("div", { class: "result-actions" },
          sourceButton(pack, it.src),
          el("button", { type: "button", class: `btn ${ok ? "primary" : "coral"}`, id: "next", disabled: true, onclick: () => { S.flow = answer(S.flow, ok); step(); } }, t`계속`))));
    result.hidden = false;
    // 「확인」을 빠르게 두 번 누르면 두 번째 누름이 같은 자리에 뜬 「계속」에 닿아 결과를 못 보고 넘어간다.
    // 결과가 뜬 뒤 잠깐은 「계속」을 막아 둔다
    const nextBtn = result.querySelector("#next");
    setTimeout(() => {
      if (!nextBtn.isConnected) return;
      nextBtn.disabled = false;
      nextBtn.focus({ preventScroll: true });
    }, NEXT_GUARD_MS);
  }

  function showSpeak(cur) {
    foot.replaceChildren();
    const card = renderSpeak(cur.item, pack, (rating) => {
      S.flow = rateSpeak(S.flow, rating);
      step();
    });
    const guide = character("present");
    if (guide) card.prepend(guide);
    card.dataset.index = String(cur.index);
    mount(body, card, notesButton(pack, lesson));
  }

  function finish() {
    const info = finishInfo(S, lesson);
    const prev = app.save;
    const sum = summary(S.flow);
    const mainCount = lesson.items.filter((i) => i.type !== "speak").length;
    const res = finishLesson(prev, pack.id, { ...info, correct: sum.firstTryCount, total: mainCount, updated: lesson.updated || null }, new Date(), app.badgeCtx());
    app.commit(res.save);
    app.sound.play(res.gained.level ? "levelup" : "done");
    app.show("done", {
      award: moduleAward(pack.id, lesson.id, prev.packs[pack.id]?.completed_lessons || [], res.save.packs[pack.id].completed_lessons),
      missed: lesson.items.filter((_, i) => S.flow.firstTry[i] === false),
      mode: "lesson", lesson, gained: res.gained, perfect: sum.perfect,
      accuracy: mainCount ? sum.firstTryCount / mainCount : 1,
      firstLessonEver: (prev.stats.lessons || 0) === 0,
    });
  }

  step();
}
