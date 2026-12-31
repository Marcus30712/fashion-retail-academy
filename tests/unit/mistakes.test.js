import test from "node:test";
import assert from "node:assert/strict";
import { entries, recordMiss, reviewAnswer } from "../../src/lesson/mistakes.js";
import { migrate, newSave } from "../../src/save/save.js";

const miss = s => recordMiss(s,"foundations","1-1",0,{q:"Retail?"},"2026-12-31");
test("misses survive migration once and advance only on scheduled answers", () => {
  let s = migrate(JSON.parse(JSON.stringify(miss(miss(newSave())))));
  assert.equal(entries(s).length,1);
  for (const [date, due] of [["2026-12-31","2027-01-01"],["2027-01-01","2027-01-04"],["2027-01-04","2027-01-11"],["2027-01-11",null]]) {
    s = reviewAnswer(s,entries(s)[0],true,date);
    assert.equal(entries(s)[0].due,due);
  }
  assert.equal(entries(s)[0].stage,3);
});
test("a miss resets the review interval", () => {
  let s = miss(newSave());
  s = reviewAnswer(s,entries(s)[0],true,"2027-01-03");
  s = reviewAnswer(s,entries(s)[0],false,"2027-01-06");
  assert.equal(entries(s)[0].stage,0);
  assert.equal(entries(s)[0].due,"2027-01-07");
});

import { readFileSync } from "node:fs";
import { revisions } from "../../src/save/review-revisions.js";
import { prompt } from "../../src/lesson/mistakes.js";

test("Revised notebook items keep their exact review slot and timing after import", () => {
  const mistakes = revisions.map(([pack,lesson,index,concept,question,,type]) => ({
    pack,lesson,index,topic:concept,question,prompt:prompt({type,concept,q:question}),stage:2,due:"2027-02-01"
  }));
  const other = {...mistakes[0],prompt:"unrelated"};
  const raw = {...newSave(),mistakes:[...mistakes,other]};
  const updated = migrate(raw);
  assert.deepEqual(updated, migrate(updated));
  assert.deepEqual(updated.mistakes.at(-1),other);
  mistakes.forEach((m,i) => {
    const read = file => JSON.parse(readFileSync(new URL("../../data/packs/"+m.pack+"/"+file,import.meta.url)));
    const lesson = read("pack.json").chapters.flatMap(c=>read(c.file).lessons).find(l=>l.id===m.lesson);
    const item = lesson.items[m.index];
    assert.notEqual(m.question,item.q);
    assert.deepEqual(updated.mistakes[i],{...m,question:item.q,prompt:prompt(item)});
  });
});
