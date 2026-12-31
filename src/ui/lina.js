import { graduated } from "../reward/wardrobe.js";
import { t } from "../core/i18n.js";
import { el } from "./dom.js";
import { wardrobe, findItem } from "../reward/wardrobe.js";

// Atlas rows follow the supplied pose sheets. Columns follow the wardrobe catalog.
export const poses = ["present", "praise", "think", "tag", "rest", "busy", "notes", "joy", "measure", "wave"];

function sprite(item, columns, pose) {
  const x = (item.frame % columns) * 100 / (columns - 1);
  const y = pose ? poses.indexOf(pose) * 100 / (poses.length - 1) : Math.floor(item.frame / columns) * 100;
  return el("span", { class: "skin-" + item.slot, style: { "background-position": `${x}% ${y}%` } });
}

export function look(outfit, accessory, pose = "wave") {
  const dressed = outfit !== "classic";
  return el("span", { class: `lina lina-${pose}${dressed ? " dressed" : ""}`, "aria-hidden": "true",
    data: { outfit, accessory } },
    dressed ? sprite(findItem(outfit), 10, pose) : null,
    accessory !== "none" ? sprite(findItem(accessory), 3) : null);
}

export function lina(pose, save) {
  const { outfit, accessory } = wardrobe(save);
  if (outfit === "classic" && !["wave", "tag", "notes", "joy"].includes(pose)) return null;
  return look(outfit, accessory, pose);
}

export function honors(app) {
  if (app.pack().id !== "store-floor" || !graduated(app.save)) return null;
  return el("button", { type: "button", class: "honors", onclick: () => app.show("wardrobe", { reward: true }) },
    el("span", { class: "medal", "aria-hidden": "true" }, "★"),
    el("span", null, el("b", null, t`매장 운영 입문 수료`), el("small", null, t`수료 보상 · 골드 교복 보기`)), "→");
}
