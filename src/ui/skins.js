import { el } from "./dom.js";
import { findItem } from "../reward/wardrobe.js";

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
