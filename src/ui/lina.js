import { el } from "./dom.js";
export function lina(pose) {
  const original = { present: "wave", think: "notes", measure: "tag", busy: "tag", praise: "joy", rest: "notes" };
  return el("span", { class: "lina lina-" + (original[pose] || pose), "aria-hidden": "true", data: { outfit: "classic", accessory: "none" } });
}
