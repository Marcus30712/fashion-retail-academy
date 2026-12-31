import test from "node:test";
import assert from "node:assert/strict";
import { guidance, drills, parseAnswer, solved } from "../../src/pack/math.js";
import { checkImport } from "../../src/save/importsave.js";
import { newSave } from "../../src/save/save.js";

test("Retail math keys match the 15 worked examples", () => {
  assert.deepEqual(drills.map(d => d.answer), [25,1.5,42,15,180,288,40,75,72,16,65,4.5,32,4,1.5]);
  assert.equal(new Set(drills.map(d => d.id)).size, 15);
});
test("Retail math accepts decimal keyboards and rejects ambiguous input", () => {
  for (const s of ["1.5","1,50"," 1.50 "]) assert.equal(parseAnswer(s), 1.5);
  for (const s of ["","1,500","12%","5e1","-1","$40"]) assert.equal(parseAnswer(s), null);
});
test("Retail math backup keeps unique known IDs and does not spend XP", () => {
  const { save } = checkImport({...newSave(), xp: 90, mathSolved:["upt","upt","bad"]});
  assert.deepEqual(solved(save), ["upt"]);
  assert.equal(save.xp, 90);
});

test("Every drill has a distinct starting cue and worked explanation", () => {
  assert.deepEqual(Object.keys(guidance).sort(), drills.map(d => d.id).sort());
  for (const [start, work] of Object.values(guidance)) {
    assert.ok(start.trim() && work.trim());
    assert.notEqual(start, work);
  }
});
