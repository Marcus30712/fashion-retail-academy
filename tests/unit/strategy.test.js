import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { levels } from "../../src/pack/roadmap.js";
import { nextLesson } from "../../src/pack/curriculum.js";
import { lessonChapter } from "../../src/appstate.js";

const load = file => JSON.parse(readFileSync(new URL("../../data/packs/strategy/" + file, import.meta.url)));
const chapters = load("pack.json").chapters.map(c => load(c.file));

test("Level 6 maps local chapters to modules 36 through 43 in order", () => {
  const done = [];
  assert.equal(chapters.length, 8);
  chapters.forEach((c, i) => {
    const module = levels[5].modules[i];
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

test("Regional decisions weight by orders and preserve the wait limit", () => {
  const choice = (chapter, lesson) => {
    const item = chapters[chapter - 36].lessons[lesson - 1].items.find(x => x.type === "choice");
    return item.options[item.answer];
  };
  const timely = 90 + 45 + 10;
  const orders = 100 + 50 + 20;
  assert.equal(choice(43, 2), (100 * timely / orders).toFixed(1) + "%");
  assert.equal(Math.ceil(orders * 0.9) - timely, 8);
  assert.equal(choice(43, 3), "Eight");
  assert.equal(chapters[7].lessons[2].items.find(x => x.type === "truefalse").answer, false);
  assert.equal(choice(36, 2), String(300 / (50 - 35)));
  assert.equal(choice(38, 1), "$1,500");
});
