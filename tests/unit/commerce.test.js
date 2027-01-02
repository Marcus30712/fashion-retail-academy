import test from "node:test";
import assert from "node:assert/strict";
import { commerceMath, commerceStudies } from "../../src/pack/commerce.js";
import { parseAnswer } from "../../src/pack/math.js";

test("Commerce calculations reconcile and accept decimal keyboard answers", () => {
  const {drills,groups} = commerceMath;
  assert.equal(drills.length, groups.length * 5);
  assert.deepEqual(drills.map(d => d.answer), [2,0.6,4,7.5,12,50,4.5,75,215,8,66,15,30,75,32]);
  for (const d of drills) {
    assert.equal(parseAnswer(String(d.answer)), d.answer);
    assert.ok(d.formula && d.hint && d.work && d.steps && d.meaning);
  }
});

test("Commerce cases have distinct actions, feedback and scoped progress", () => {
  const {studies,topics} = commerceStudies;
  assert.equal(studies.length, topics.length * 5);
  for (const item of studies) {
    assert.equal(new Set(item.options.map(([action]) => action)).size, 3);
    assert.ok(item.options[item.answer]);
    assert.ok(item.options.every(([,why]) => why.length > 20));
  }
  const save = { mathSolved:["ctr"], caseStudies:["fit"], commerceMath:["ctr","ctr","unknown"],
    commerceCases:["fit","fit","unknown"] };
  assert.deepEqual(commerceMath.solved(save), ["ctr"]);
  assert.deepEqual(commerceStudies.completedCases(save), ["fit"]);
  assert.deepEqual(commerceMath.solved({mathSolved:["ctr"]}), []);
  assert.deepEqual(commerceStudies.completedCases({caseStudies:["fit"]}), []);
});
