import { levels } from "./roadmap.js";

export const tracks = ["foundations", "affordable", "management", "premium", "luxury", "strategy", "simulation"];
export const hasLina = id => tracks.includes(id) || id === "store-floor";
export const moduleOffset = id => (levels[tracks.indexOf(id)]?.modules[0].id ?? 1) - 1;
export const releasedLessons = tracks.reduce((count, _, i) =>
  count + levels[i].modules.reduce((n, m) => n + m.lessons.length, 0), 0);
