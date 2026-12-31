import { el, mount, dialog, toast, bar } from "./dom.js";
import { tabBar } from "./nav.js";
import { lang, t } from "../core/i18n.js";
import { collection, catalog, dress, wardrobe, findItem } from "../reward/wardrobe.js";
import { look, poses } from "./skins.js";

export function render(root, app, params = {}) {
  const name = (item) => item[lang()];
  let pose = "wave";
  let slot = "outfit";
  let selected = params.reward ? "honors" : wardrobe(app.save).outfit;
  const main = el("main");
  mount(root, el("div", { class: "screen closet with-tabs" }, main,
    tabBar("wardrobe", (id) => app.show(id))));

  function update(focus) {
    const w = wardrobe(app.save);
    const item = findItem(selected);
    const owned = w.owned.has(selected);
    const wearing = w[slot] === selected;
    const locked = item.reward && !owned;
    const { total, count, next } = collection(w, slot);
    const label = t`수집 ${count}/${total} · ${Math.round(count * 100 / total)}%`;
    const goal = !next ? t`수집 완료!` : next.reward ? t`골드 교복은 매장 실습 6개를 완료하면 받아요.` :
      next.cost > w.balance ? t`${name(next)}까지 ${next.cost - w.balance} XP 남았어요` :
      t`${name(next)} · ${next.cost} XP로 획득 가능`;
    const missing = item.cost - w.balance;
    const preview = { ...w, [slot]: selected };
    const action = wearing ? t`착용 중` : owned ? t`착용하기` :
      locked ? t`수료 후 착용 가능` : missing > 0 ? t`${missing} XP 더 필요해요` : t`${item.cost} XP로 획득`;
    const apply = async () => {
      if (!owned) {
        const ok = await dialog({ title: name(item), body: t`${item.cost} XP를 사용하고 착용할까요? 남는 XP는 ${w.balance - item.cost}입니다.`,
          buttons: [{ label: t`취소`, value: false }, { label: t`획득하고 착용`, kind: "primary", value: true }] });
        if (!ok || app.screen !== "wardrobe") return;
      }
      const next = dress(app.save, item.id, !owned);
      if (next !== app.save && app.commit(next, true)) {
        toast(t`${name(item)} 적용 완료`);
        update(item.id);
      }
    };
    const option = (key, label) => el("button", { type: "button", data: { slot: key },
      "aria-pressed": String(key === slot), onclick: () => {
        slot = key; selected = w[key]; update(key);
      } }, label);
    const cards = catalog.filter((it) => it.slot === slot).map((it) => el("button", {
      type: "button", class: "closet-item", data: { item: it.id }, "aria-pressed": String(it.id === selected),
      onclick: () => { selected = it.id; update(it.id); },
    }, slot === "outfit" ? look(it.id, "none") : it.frame < 0 ? el("span", { class: "no-prop" }, "∅") :
      el("span", { class: "prop-thumb" }, look("classic", it.id)),
    el("b", null, name(it)), el("small", null, w[slot] === it.id ? t`착용 중` : w.owned.has(it.id) ? t`보유 중` : it.reward ? t`수료 보상` : `${it.cost} XP`)));
    mount(main,
      el("header", { class: "closet-top" }, el("h1", null, t`의상실`),
        el("strong", { id: "balance" }, t`사용 가능 ${w.balance} XP`)),
      el("section", { class: "fitting", "aria-live": "polite" },
        preview.outfit === "classic" ? look(preview.outfit, preview.accessory) :
          el("button", { type: "button", class: "pose-preview", "aria-label": t`다음 포즈 보기`,
            onclick: () => {
              pose = poses[(poses.indexOf(pose) + 1) % poses.length];
              update();
              main.querySelector(".pose-preview").focus({ preventScroll: true });
            } }, look(preview.outfit, preview.accessory, pose), el("small", null, t`다음 포즈 보기`)),
        el("div", null, el("small", null, wearing ? t`현재 스타일` : t`미리보기`),
          el("h2", null, name(item)),
          el("p", null, name(findItem(slot === "outfit" ? preview.accessory : preview.outfit))),
          el("button", { type: "button", class: "btn primary wide", id: "wear", disabled: locked || wearing || (!owned && missing > 0), onclick: apply }, action))),
      el("p", { class: "closet-tip" }, locked ? t`골드 교복은 매장 실습 6개를 완료하면 받아요.` : t`학습으로 얻은 XP를 사용해도 누적 XP와 레벨은 유지돼요.`),
      el("div", { class: "closet-switch" }, option("outfit", t`의상`), option("accessory", t`액세서리`)),
      el("div", { class: "collection" },
        el("strong", null, label), bar(count, total, "collection-bar", label),
        next ? el("button", { type: "button", onclick: () => { selected = next.id; update(next.id); } }, goal, " →") : goal),
      el("div", { class: "closet-grid" }, cards));
    if (focus) main.querySelector(`[data-item="${focus}"],[data-slot="${focus}"]`)?.focus({ preventScroll: true });
  }
  update();
}
