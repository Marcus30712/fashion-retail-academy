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
