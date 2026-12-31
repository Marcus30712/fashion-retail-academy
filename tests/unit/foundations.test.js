import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { levels } from "../../src/pack/roadmap.js";
import { migrate } from "../../src/save/save.js";

test("Move manager history exactly once without touching practice", () => {
  const legacy = { xp: 42, packs: { foundations: { completed_lessons: ["1-1","1-2","1-3"],
    review: [{ lessonId: "1-3", index: 5 }], current_lesson: "1-3", seen_updates: { "1-3": "2026-01-01" } },
    "store-floor": { completed_lessons: ["1-1"] } } };
  const save = migrate(legacy);
  const f = save.packs.foundations;
  assert.deepEqual(f.completed_lessons, ["1-1","1-2","6-3"]);
  assert.equal(f.current_lesson, "6-3");
  assert.equal(f.review[0].lessonId, "6-3");
  assert.equal(f.seen_updates["6-3"], "2026-01-01");
  assert.equal(save.xp, 42);
  assert.deepEqual(save.packs["store-floor"].completed_lessons, ["1-1"]);
  f.completed_lessons.push("1-3");
  assert.deepEqual(migrate(save).packs, save.packs);
});

test("All 21 Level 1 lessons match the roadmap", () => {
  const load = file => JSON.parse(readFileSync(new URL("../../data/packs/foundations/" + file, import.meta.url)));
  const chapters = load("pack.json").chapters;
  assert.equal(chapters.length, 7);
  chapters.forEach(({ file, title }, i) => {
    const m = levels[0].modules[i];
    const ls = load(file).lessons;
    assert.equal(m.title, title);
    assert.deepEqual(ls.map(l => l.title), m.lessons);
    assert.deepEqual(ls.map(l => l.id), [1,2,3].map(j => (i+1)+"-"+j));
    assert.ok(ls.every(l => l.items.length === 6));
  });
});
