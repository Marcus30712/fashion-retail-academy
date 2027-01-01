import { dialog, el } from "./dom.js";
import { t } from "../core/i18n.js";

let registration;
let pending = false;
let prompted = false;
let targetBuild;
const marker = () => "academy.lastBuild:" + new URL(".", location.href).pathname;
let activeDialog = false;
const support = () => window.APP_BUILD && !window.APP_LOCAL_CHAPTERS && window.isSecureContext && "serviceWorker" in navigator;

function ask(worker, message) {
  return new Promise((resolve, reject) => {
    if (!worker) return reject(new Error("No controller"));
    const { port1, port2 } = new MessageChannel();
    const timer = setTimeout(() => { port1.close(); reject(new Error("No response")); }, message === "repair" ? 30000 : 5000);
    port1.onmessage = ({ data }) => {
      clearTimeout(timer);
      port1.close();
      if (data.error) reject(new Error("Cache unavailable"));
      else resolve(data);
    };
    worker.postMessage(message, [port2]);
  });
}

export async function offerUpdate(app, manual = false) {
  if (!pending || activeDialog || (!manual && prompted)) return;
  if (!["welcome", "home", "settings", "badges", "chooser", "done"].includes(app.screen) || document.hidden || document.querySelector(".modal-back, dialog[open]")) return;
  prompted = activeDialog = true;
  const accept = await dialog({
    title: t`새 버전이 준비됐어요`, cls: "update-dialog",
    body: el("p", null, t`지금 새로고침하면 새 버전이 열려요. 완료한 학습 기록은 유지됩니다. 나중에 설정에서도 적용할 수 있어요.`),
    buttons: [{ label: t`나중에`, value: false }, { label: t`지금 업데이트`, value: true, kind: "primary" }]
  });
  activeDialog = false;
  if (accept) {
    try { localStorage.setItem(marker(), targetBuild); } catch { /* Storage is optional. */ }
    location.reload();
  }
}

export function watchUpdates(app) {
  if (!support()) return;
  const sw = navigator.serviceWorker;
  // When the app was closed, the network may already have served the new page.
  try {
    const previous = localStorage.getItem(marker());
    localStorage.setItem(marker(), window.APP_BUILD);
    if (previous && previous !== window.APP_BUILD) {
      queueMicrotask(() => dialog({
        cls: "updated-dialog", title: t`업데이트 완료`,
        body: el("p", null, t`새 버전이 적용되었습니다. 설정에서 오프라인 준비 상태를 확인하세요.`),
        buttons: [{ label: t`알겠어요`, kind: "primary" }]
      }));
    }
  } catch { /* Storage may be disabled. */ }
  async function changed() {
    try {
      const controller = sw.controller;
      const report = await ask(controller, "build");
      if (controller !== sw.controller) return;
      if (report.hash !== targetBuild) prompted = false;
      targetBuild = report.hash;
      pending = report.hash !== window.APP_BUILD;
      window.dispatchEvent(new Event("academy-build"));
      if (pending) offerUpdate(app);
    } catch { /* A previous worker may not yet support build queries. */ }
  }
  document.addEventListener("close", () => offerUpdate(app), true);
  sw.addEventListener("controllerchange", changed);
  registration = sw.register("sw.js", { updateViaCache: "none" }).catch(() => null);
  const check = async () => {
    if (document.hidden) return;
    offerUpdate(app);
    const reg = await registration;
    if (reg && navigator.onLine && !reg.installing) reg.update().catch(() => {});
  };
  document.addEventListener("visibilitychange", check);
  window.addEventListener("online", check);
  setInterval(check, 30 * 60 * 1000);
}

export function offlinePanel(app) {
  const status = el("p", { role: "status", id: "offline-status", class: "muted" });
  const action = el("button", { class: "btn ghost wide", id: "offline-check", onclick: () => inspect(true) }, t`오프라인 준비하기`);
  const update = el("button", { class: "btn ghost wide", id: "check-update", onclick: checkUpdate }, t`업데이트 확인`);
  const note = el("p", { role: "status", class: "muted", id: "update-note" });
  const refresh = () => {
    if (!status.isConnected) return;
    update.textContent = pending ? t`지금 업데이트` : t`업데이트 확인`;
    if (pending) note.textContent = t`새 버전이 준비됐어요`;
    inspect(false);
  };
  async function inspect(repair) {
    if (action.disabled) return;
    action.disabled = true;
    status.textContent = t`저장된 파일 확인 중…`;
    try {
      const reg = await registration;
      if (!reg || !navigator.serviceWorker.controller) {
        status.textContent = reg ? t`첫 설치 중입니다. 인터넷 연결을 유지하고 잠시 후 다시 확인하세요.` : t`오프라인 저장을 사용할 수 없어요. 연결과 브라우저 설정을 확인하세요.`;
        return;
      }
      const report = await ask(navigator.serviceWorker.controller, repair ? "repair" : "offline");
      if (report.hash !== window.APP_BUILD) {
        status.textContent = t`버전이 다릅니다. 업데이트 후 다시 확인하세요.`;
        return;
      }
      const ready = report.missing === 0;
      status.textContent = ready ? t`오프라인 준비 완료 · 단원 ${report.chapters}개 저장됨`
        : t`전체 ${report.total}개 파일 중 ${report.missing}개가 없습니다. 온라인에서 다시 준비하세요.`;
      action.textContent = ready ? t`다시 확인` : t`오프라인 준비하기`;
    } catch { status.textContent = t`저장 상태를 확인하지 못했어요. 잠시 후 다시 시도하세요.`; }
    finally { action.disabled = false; }
  }
  async function checkUpdate() {
    if (pending) return offerUpdate(app, true);
    update.disabled = true;
    note.textContent = t`업데이트 확인 중…`;
    try {
      const reg = await registration;
      if (!reg || !navigator.onLine) throw new Error("Unavailable");
      await reg.update();
      if (pending) return offerUpdate(app, true);
      note.textContent = reg.installing || reg.waiting ? t`새 버전을 준비하고 있어요.` : t`새 업데이트가 없습니다.`;
    } catch { note.textContent = t`업데이트를 확인할 수 없습니다. 연결 후 다시 시도하세요.`; }
    finally { update.disabled = false; }
  }
  const section = (title, ...children) => el("section", { class: "panel set-row" }, el("h2", null, title), children);
  if (!support()) return section(t`오프라인 학습`, el("p", { class: "muted" }, window.APP_LOCAL_CHAPTERS
    ? t`오프라인 파일에 수업이 포함되어 있습니다. 업데이트는 웹 앱에서 확인하세요.`
    : t`오프라인 저장을 사용할 수 없어요. 연결과 브라우저 설정을 확인하세요.`));
  window.addEventListener("academy-build", refresh, { signal: app.settingsEvents.signal });
  queueMicrotask(refresh);
  return [section(t`오프라인 학습`, status, action),
    section(t`최신 버전 받기`, el("p", { class: "muted" }, "v" + window.APP_VERSION + " · " + window.APP_BUILD), note, update)];
}
