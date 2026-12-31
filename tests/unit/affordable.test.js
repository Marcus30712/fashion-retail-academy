import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { levels } from "../../src/pack/roadmap.js";
import { nextLesson } from "../../src/pack/curriculum.js";
import { lessonChapter } from "../../src/appstate.js";

const load = file => JSON.parse(readFileSync(new URL("../../data/packs/affordable/" + file, import.meta.url)));
const chapters = load("pack.json").chapters.map(c => load(c.file));

test("Level 2 maps local chapters to modules 8 through 15 in order", () => {
  const done = [];
  assert.equal(chapters.length, 8);
  chapters.forEach((c, i) => {
    const module = levels[1].modules[i];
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

test("Case answers follow the stated retail arithmetic", () => {
  const checks = [[8,2,(6-4)*3],[10,1,12-3-2],[10,3,36-6*4],[12,1,(1200-960)/2],
    [14,2,50*.8*.9],[14,3,20*(20-10)/(15-10)],[15,2,90/72]];
  for (const [m,n,value] of checks) {
    const item = chapters[m-8].lessons[n-1].items[3];
    assert.equal(parseFloat(item.options[item.answer].replace("$","")), value);
  }
});
