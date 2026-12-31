import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { levels } from "../../src/pack/roadmap.js";
import { nextLesson } from "../../src/pack/curriculum.js";
import { lessonChapter } from "../../src/appstate.js";

const load = file => JSON.parse(readFileSync(new URL("../../data/packs/management/" + file, import.meta.url)));
const chapters = load("pack.json").chapters.map(c => load(c.file));

test("Level 3 maps local chapters to modules 16 through 23 in order", () => {
  const done = [];
  assert.equal(chapters.length, 8);
  chapters.forEach((c, i) => {
    const module = levels[2].modules[i];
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
  assert.equal(done.length, 24);
  assert.equal(nextLesson(chapters, done), null);
});
