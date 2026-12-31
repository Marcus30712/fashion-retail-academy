import { el } from "./dom.js";
export function lina(pose) {
  return el("span", { class: "lina lina-" + pose, "aria-hidden": "true", data: { outfit: "classic", accessory: "none" } });
}
