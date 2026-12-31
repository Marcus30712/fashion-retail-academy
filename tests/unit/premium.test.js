import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { levels } from "../../src/pack/roadmap.js";
import { nextLesson } from "../../src/pack/curriculum.js";
import { lessonChapter } from "../../src/appstate.js";

const load = file => JSON.parse(readFileSync(new URL("../../data/packs/premium/" + file, import.meta.url)));
const chapters = load("pack.json").chapters.map(c => load(c.file));

test("Level 4 maps local chapters to modules 24 through 29 in order", () => {
  const done = [];
  assert.equal(chapters.length, 6);
  chapters.forEach((c, i) => {
    const module = levels[3].modules[i];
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
  assert.equal(done.length, 18);
  assert.equal(nextLesson(chapters, done), null);
});

test("Premium cases use the correct denominators and service limit", () => {
  const answer = (c, n) => {
    const item = chapters[c - 24].lessons[n - 1].items.find(x => x.type === "choice");
    return item.options[item.answer];
  };
  assert.match(answer(26, 1), /\$3\.50/);
  assert.equal(answer(29, 1), (15 / 50 * 100) + "%");
  assert.equal(answer(29, 2), "$" + ((120 - 75) * 6 - 30));
  assert.equal(answer(29, 3), "B with a $" + (5 * 45 - 150) + " gain and four-minute wait");
});
