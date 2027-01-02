import { credits } from "./credits.js";
import { betaHelp } from "./betaHelp.js";
import { tutorialButton } from "./tutorial.js";
import { offlinePanel } from "./updates.js";
// 설정: 언어(한/영), 화면(시스템·밝게·어둡게), 소리, 하루 목표, 회사 바꾸기, 저장 내보내기/가져오기, 판 번호
import { el, mount, dialog, toast, langPick, segment } from "./dom.js";
import { tabBar, sectionTitle } from "./nav.js";
import { getTheme, setTheme } from "./theme.js";
import { t, lang } from "../core/i18n.js";
import { themeKey } from "../config.js";
import { DAILY_GOALS } from "../core/rules.js";
import { setDailyGoal } from "../appstate.js";
import { checkAcademyBackup, checkImport, importCompare, notSaveText } from "../save/importsave.js";

const VERSION = () => (typeof window.APP_VERSION === "string" && window.APP_VERSION) || t`개발판`;

function row(title, control, note = null) {
  return el("section", { class: "panel set-row" }, el("h2", null, title), control, note ? el("p", { class: "muted" }, note) : null);
}

function exportSave(app) {
  const data = app.retail ? { ...app.save, product: "fashion-retail-academy" } : app.save;
  const text = JSON.stringify(data, null, 1);
  const url = URL.createObjectURL(new Blob([text], { type: "application/json" }));
  const a = el("a", { href: url, download: `${app.retail ? "fashion-retail-academy" : app.cfg.id}-save-${app.today()}.json` });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  toast(t`저장을 파일로 내보냈어요.`);
}

function seasonComparison(current, incoming) {
  if (!current.storeSeasons && !incoming.storeSeasons) return null;
  const counts = s => (s.storeSeasons?.active?.length ?? 0) + " / 4 weeks · " +
    (s.storeSeasons?.reports?.length ?? 0) + " reports";
  return el("section", {class:"season-comparison"}, el("strong",null,"Online Store Simulator"),
    el("p",null,"Device · " + counts(current)),el("p",null,"File · " + counts(incoming)),
    current.storeSeasons && el("p",{class:"warn"},"Import replaces your season, reports and personal best. Records will not merge."));
}

async function importSave(app, file) {
  let raw;
  try { raw = JSON.parse(await file.text()); } catch { toast(notSaveText(), "bad"); return; }
  const res = app.retail ? checkAcademyBackup(raw, app.index.map(p => p.id)) : checkImport(raw);
  if (!res.ok) { toast(notSaveText(), "bad"); return; }
  const cmp = importCompare(app.save, res.save);
  const ok = await dialog({
    title: t`저장 가져오기`,
    body: [app.retail && lang() === "en" ? el("p", null, "On this device · " + importCompare(app.save, app.save).summary) : null,
      el("p", null, app.retail && lang() === "en" ? "From this file · " + cmp.summary : cmp.summary), cmp.warn ? el("p", { class: "warn" }, cmp.warn) : null,
      app.retail && seasonComparison(app.save, res.save),
      el("p", { class: "muted" }, t`지금 기록은 가져온 기록으로 바뀌어요.`)],
    buttons: [{ label: t`그만두기`, value: false }, { label: t`가져오기`, value: true, kind: "primary" }],
  });
  if (!ok) return;
  if (!app.replaceSave(res.save)) return;
  toast(t`저장을 가져왔어요.`);
}

export function render(root, app) {
  app.settingsEvents?.abort();
  app.settingsEvents = new AbortController();
  const s = app.save.settings;
  const rerender = () => render(root, app);
  const pending = app.save.goal_pending;
  const fileInput = el("input", {
    type: "file", accept: "application/json,.json", class: "sr", id: "import-file", tabindex: "-1",
    onchange: async (e) => { const f = e.target.files && e.target.files[0]; e.target.value = ""; if (f) await importSave(app, f); },
  });
  const pack = app.pack();
  mount(root, el("div", { class: "screen settings-screen with-tabs" },
    !app.retail && el("header", { class: "top" },
      el("span", { class: "app-mark", "aria-hidden": "true" }, app.cfg.iconText),
      el("span", { class: "app-name" }, app.cfg.name)),
    el("main", null,
      el("h1", null, t`설정`),
      app.retail && sectionTitle("Preferences"),
      !app.retail && row(t`언어`, langPick(lang(), (l) => app.setLanguage(l)), t`화면 문구만 바뀌어요. 레슨 내용은 그대로예요.`),
      row(t`화면`, segment(t`화면`, [["system", t`시스템`], ["light", t`밝게`], ["dark", t`어둡게`]], getTheme(themeKey(app.cfg)),
        (v) => { setTheme(themeKey(app.cfg), v); rerender(); })),
      row(t`소리`, segment(t`소리`, [[true, t`켜기`], [false, t`끄기`]], s.sound !== false,
        (v) => { app.commit({ ...app.save, settings: { ...app.save.settings, sound: v } }); rerender(); })),
      app.retail && sectionTitle("Learning"),
      app.retail && tutorialButton(),
      row(t`하루 목표`, segment(t`하루 목표`, DAILY_GOALS.map((g) => [g, `${g} XP`]), pending ? pending.value : s.dailyGoal,
        (v) => { app.commit(setDailyGoal(app.save, v, app.today())); rerender(); }),
      pending ? t`새 목표 ${pending.value} XP는 내일부터 적용돼요.` : null),
      app.index.length > 1 && pack
        ? row(t`회사`, el("button", { type: "button", class: "btn ghost wide", onclick: () => app.show("chooser") }, t`회사 바꾸기 (지금: ${pack.name})`))
        : null,
      app.retail && sectionTitle("Data & offline access"),
      row(t`저장`, el("div", { class: "btn-row" },
        el("button", { type: "button", class: "btn ghost", id: "export", onclick: () => exportSave(app) }, t`저장 내보내기`),
        el("button", { type: "button", class: "btn ghost", id: "import", onclick: () => fileInput.click() }, t`저장 가져오기`),
        fileInput), t`기록은 이 브라우저에만 있어요. 가끔 내보내 두면 다른 기기로 옮기거나 되살릴 수 있어요.`),
      offlinePanel(app),
      row(t`홈 화면에 추가`, el("button", { type: "button", id: "install-guide", class: "btn ghost wide",
        onclick: () => dialog({
          title: t`홈 화면에 추가하는 방법`, cls: "home-guide",
          body: el("div", null,
            el("h3", null, "iPhone · Safari"),
            el("ol", { class: "ins-steps" },
              el("li", null, t`Safari에서 웹사이트를 열고 공유 버튼을 누르세요.`),
              el("li", null, t`홈 화면에 추가를 선택하세요. 보이지 않으면 동작 편집에서 추가하세요.`),
              el("li", null, t`웹 앱으로 열기 옵션이 있으면 켜고 추가를 누르세요.`)),
            el("h3", null, "Android · Chrome"),
            el("p", null, t`Chrome의 ⋮ 메뉴에서 홈 화면에 추가 또는 앱 설치를 선택하고 확인하세요.`),
            el("p", { class: "muted" }, t`처음에는 온라인으로 실행하세요. 설치 전에 설정에서 학습 기록을 내보내 두세요.`)),
          buttons: [{ label: t`알겠어요`, kind: "primary" }]
        }) }, t`홈 화면에 추가하는 방법`)),
      app.retail && betaHelp(VERSION()),
      app.retail && credits(),
      el("p", { class: "muted center version" }, t`판 ${VERSION()}`, pack && pack.version ? ` · ${t`자료 ${pack.version}`}` : "")),
    tabBar("settings", (id) => app.show(id))));
}
