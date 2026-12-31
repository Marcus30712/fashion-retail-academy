import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { levels } from "../../src/pack/roadmap.js";
import { nextLesson } from "../../src/pack/curriculum.js";
import { lessonChapter } from "../../src/appstate.js";

const load = file => JSON.parse(readFileSync(new URL("../../data/packs/luxury/" + file, import.meta.url)));
const chapters = load("pack.json").chapters.map(c => load(c.file));

test("Level 5 maps local chapters to modules 30 through 35 in order", () => {
  const done = [];
  assert.equal(chapters.length, 6);
  chapters.forEach((c, i) => {
    const module = levels[4].modules[i];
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

test("Luxury performance uses sold units and contacted clients as denominators", () => {
  const selected = chapters[5].lessons.map(l => {
    const item = l.items.find(x => x.type === "choice");
    return item.options[item.answer];
  });
  assert.equal(selected[0], 100 * 18 / (18 + 6) + "%");
  assert.equal(selected[1], 100 * 6 / 30 + "%");
  assert.match(selected[2], /Protect the hold/);
});
