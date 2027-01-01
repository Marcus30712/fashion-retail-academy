import test from "node:test";
import assert from "node:assert/strict";
import { newSave, migrate } from "../../src/save/save.js";
import { finishLesson } from "../../src/reward/finish.js";
import { learningReport } from "../../src/pack/academy.js";

test("legacy completions are unscored and replay replaces the previous score", () => {
  const finish = (save, correct) => finishLesson(save, "foundations", { lessonId:"1-1", correct, total:4 }).save;
  const legacy = finish(newSave());
  assert.equal(learningReport(legacy).areas[0].total,0);
  const saved = migrate(JSON.parse(JSON.stringify(finish(legacy,0))));
  assert.equal(learningReport(saved).practice[0].lessonId,"1-1");
  const report = learningReport(finish(saved,4));
  assert.deepEqual(report.areas[0], {correct:4,total:4,measured:1});
  assert.deepEqual(report.practice,[]);
});

test("weight by questions and rank at most three scored lessons", () => {
  const ids = ["1-1","1-2","1-3","2-1","2-2"];
  const scores = Object.fromEntries(ids.map((id,i) => [id,{correct:4-i,total:i===0?8:4}]));
  scores["2-2"].correct = 9;
  const report = learningReport({packs:{foundations:{completed_lessons:ids,scores}}});
  assert.deepEqual(report.areas[0],{correct:10,total:20,measured:4});
  assert.deepEqual(report.practice.map(p=>p.lessonId),["2-1","1-1","1-3"]);
});

import { moduleAward, remainingText, studyMinutes } from "../../src/pack/academy.js";

test("A module celebration requires a new core completion, even with overlapping bonus IDs", () => {
  const ids = ["1-1", "1-2", "1-3"];
  assert.equal(moduleAward("foundations", "1-2", ["1-1"], ids.slice(0,2)), null);
  assert.equal(moduleAward("foundations", "1-3", ids.slice(0,2), ids).id, 1);
  assert.equal(moduleAward("foundations", "1-3", ids, ids), null);
  assert.equal(moduleAward("store-floor", "1-1", [], ids), null);
  assert.equal(remainingText({packs:{"store-floor":{completed_lessons:ids}}}), "144 core lessons left to graduate");
  assert.equal(studyMinutes({itemCount:5,speakCount:1}), 6);
});

test("Module scores exclude incomplete lessons and put the lowest rate first",()=>{
  const scores={"1-1":{correct:4,total:5},"1-2":{correct:3,total:5},"2-1":{correct:2,total:5},"2-2":{correct:5,total:5}};
  const {subjects}=learningReport({packs:{foundations:{completed_lessons:["1-1","1-2","2-1"],scores}}});
  assert.deepEqual(subjects.map(s=>[s.number,s.correct,s.total]),[[2,2,5],[1,7,10]]);
});
