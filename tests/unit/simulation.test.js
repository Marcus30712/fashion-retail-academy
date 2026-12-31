import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { levels } from "../../src/pack/roadmap.js";
import { nextLesson } from "../../src/pack/curriculum.js";
import { lessonChapter } from "../../src/appstate.js";

const load = file => JSON.parse(readFileSync(new URL("../../data/packs/simulation/" + file, import.meta.url)));
const chapters = load("pack.json").chapters.map(c => load(c.file));

test("Level 7 maps local chapters to modules 44 through 48 in order", () => {
  const done = [];
  assert.equal(chapters.length, 5);
  chapters.forEach((c, i) => {
    const module = levels[6].modules[i];
    assert.equal(c.title, module.title);
    assert.deepEqual(c.lessons.map(l => l.title), module.lessons);
    c.lessons.forEach((l, j) => {
      assert.equal(l.id, module.id + "-" + (j + 1));
      assert.equal(lessonChapter({ chapters }, l.id).id, i + 1);
      assert.equal(nextLesson(chapters, done), l.id);
      assert.equal(l.items.length, 6);
      done.push(l.id);
    });
  });
  assert.equal(done.length, 15);
  assert.equal(nextLesson(chapters, done), null);
});

import { runShift } from "../../src/pack/shift.js";
import { releasedLessons } from "../../src/pack/tracks.js";

test("All 243 paths reconcile stock, profit and separate people targets", () => {
  let wins = 0;
  for (let n = 0; n < 243; n++) {
    const path = [...n.toString(3).padStart(5, "0")].map(Number);
    const s = runShift(path);
    const sold = s.log.reduce((sum, row) => sum + row.sold, 0);
    assert.ok(s.finished && s.stock >= 0);
    assert.equal(s.stock + sold, 32 + [12, 24, 32][path[2]]);
    assert.equal(s.profit, s.log.reduce((sum, row) => sum + row.gain, 0));
    assert.equal(s.success, s.profit >= 600 && s.team >= 75 && s.guests >= 75);
    if (s.success) wins++;
  }
  assert.ok(wins > 0 && wins < 243);
  assert.equal(runShift([0,1,1,1,0]).profit, 635);
  assert.equal(runShift([0,7]).stock, 32);
  assert.equal(releasedLessons, 144);
});
