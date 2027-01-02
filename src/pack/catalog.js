import { courseGroups } from "./tracks.js";

function totals(rows) {
  const sum = field => rows.reduce((n, row) => n + row[field], 0);
  return { done: sum("done"), total: sum("total"), modules: sum("modules"), chapters: sum("chapters") };
}

// Only published lessons count. IDs can repeat across different packs.
export function catalog(index, save) {
  const available = new Map(index.map(pack => [pack.id, pack]));
  const extra = index.filter(pack => !courseGroups.some(group => group.ids.includes(pack.id)));
  const groups = [];
  for (const { key, label, ids } of [...courseGroups, { key: "other", label: "Other courses", ids: extra.map(p => p.id) }]) {
    const courses = [];
    for (const id of ids) {
      const pack = available.get(id);
      if (!pack) continue;
      const completed = new Set(save.packs?.[id]?.completed_lessons || []);
      const lessons = pack.chapters.flatMap(c => c.lessons);
      const done = lessons.filter(l => completed.has(l.id)).length;
      const modules = key === "core" || key === "digital" ? pack.chapters.length : 0;
      courses.push({ pack, done, total: lessons.length, modules, chapters: pack.chapters.length - modules });
    }
    if (courses.length) groups.push({ key, label, courses, ...totals(courses) });
  }
  return { groups, count: index.length, ...totals(groups) };
}
