import { levels } from "./roadmap.js";

export const tracks = ["foundations", "affordable", "management", "premium", "luxury", "strategy", "simulation"];
export const digitalTracks = ["ec-foundations", "ec-operations", "ec-growth", "ec-omnichannel"];
export const courseGroups = [
  { key: "core", label: "Core Academy", ids: tracks },
  { key: "digital", label: "Digital Commerce", ids: digitalTracks },
  { key: "bonus", label: "Bonus Courses", ids: ["store-floor"] }
];
export const hasLina = id => courseGroups.some(group => group.ids.includes(id));
export const moduleOffset = id => (levels[tracks.indexOf(id)]?.modules[0].id ?? 1) - 1;
export const releasedLessons = tracks.reduce((count, _, i) =>
  count + levels[i].modules.reduce((n, m) => n + m.lessons.length, 0), 0);
