import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { academyProgress } from "../../src/pack/academy.js";
import { tracks } from "../../src/pack/tracks.js";
import { levels } from "../../src/pack/roadmap.js";

test("A duplicate, bonus or unknown completion cannot issue a certificate", () => {
  const report = academyProgress({ packs: {
    foundations: { completed_lessons: ["1-1", "1-1", "48-3"] },
    "store-floor": { completed_lessons: ["1-2"] }
  } });
  assert.equal(report.count, 1);
  assert.equal(report.rows[0].next.id, "1-2");
  assert.equal(report.graduated, false);
});

test("All release lessons agree with the roadmap and contain a goal, notes, explanation and speaking practice", () => {
  const packs = {};
  let activities = 0;
  for (const [i, id] of [...tracks, "store-floor"].entries()) {
    const read = file => JSON.parse(readFileSync(new URL("../../data/packs/" + id + "/" + file, import.meta.url)));
    const lessons = read("pack.json").chapters.flatMap(c => read(c.file).lessons);
    if (levels[i]) assert.deepEqual(lessons.map(l => l.id), levels[i].modules.flatMap(m => m.lessons.map((_, j) => m.id + "-" + (j + 1))));
    packs[id] = { completed_lessons: lessons.map(l => l.id) };
    for (const l of lessons) {
      assert.ok(l.goal && l.cards.length && l.items.some(q => q.type === "speak"), id + l.id);
      for (const item of l.items) {
        assert.ok(item.explain || item.model, id + l.id);
        if (item.options) assert.equal(new Set(item.options).size, item.options.length);
        activities++;
      }
    }
  }
  assert.equal(activities, 903);
  packs["ec-foundations"] = { completed_lessons: ["EC01.1", "EC01.2", "EC01.3"] };
  assert.equal(academyProgress({ packs }).total, 144);
  assert.equal(academyProgress({ packs }).graduated, true);
  packs.simulation.completed_lessons.pop();
  assert.equal(academyProgress({ packs }).graduated, false);
});

test("A worked calculation from each level reconciles to its selected answer", () => {
  const cases = [
    ["foundations", 5, 2, "$" + (20 * 0.8 - 10)],
    ["affordable", 7, 2, "$" + (50 * 0.8 * 0.9)],
    ["management", 5, 2, (2000 - 1200) / 2000 * 100 + "%"],
    ["premium", 6, 2, "$" + ((120 - 75) * 6 - 30)],
    ["luxury", 6, 1, 100 * 18 / 24 + "%"],
    ["strategy", 4, 2, (24 + 30 + 36) / 3 + " units and " + Math.abs(34 - 30) + " units"],
    ["simulation", 5, 1, "Two left and $" + (18 * (50 - 20) - 300) + " profit"]
  ];
  for (const [id, c, n, expected] of cases) {
    const chapter = JSON.parse(readFileSync(new URL("../../data/packs/" + id + "/ch" + c + ".json", import.meta.url)));
    const question = chapter.lessons[n - 1].items.find(i => i.type === "choice");
    assert.equal(question.options[question.answer], expected, id);
  }
});
