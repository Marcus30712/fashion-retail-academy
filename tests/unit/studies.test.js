import test from "node:test";
import assert from "node:assert/strict";
import { studies, completedCases, topics } from "../../src/pack/studies.js";
import { newSave } from "../../src/save/save.js";
import { checkImport } from "../../src/save/importsave.js";

test("Each case has three distinct decisions and three explanations", () => {
  assert.equal(studies.length, 15);
  assert.equal(topics.length * 5, studies.length);
  assert.equal(new Set(studies.map(s => s.id)).size, 15);
  for (const s of studies) {
    assert.equal(s.options.length, 3);
    assert.ok(s.options[s.answer]);
    for (const field of [0,1]) assert.equal(new Set(s.options.map(o => o[field])).size, 3);
  }
});
test("Case progress survives backup separately from math, XP and paid insights", () => {
  const original = {...newSave(), xp: 60, insights: ["fit"], mathSolved: ["upt"], caseStudies: ["count","count","unknown"]};
  const {save} = checkImport(JSON.parse(JSON.stringify(original)));
  assert.deepEqual(completedCases(save), ["count"]);
  for (const key of ["xp", "mathSolved", "insights"]) assert.deepEqual(save[key],original[key]);
});
