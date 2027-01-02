import test from "node:test";
import assert from "node:assert/strict";
import {profile,visibleBadges,milestones} from "../../src/reward/profile.js";
import {weekReport,logLesson} from "../../src/pack/activity.js";
import {wallet} from "../../src/reward/insights.js";
import {newSave} from "../../src/save/save.js";
import {checkImport} from "../../src/save/importsave.js";

const index=["foundations","store-floor"].map(id=>({id,name:id,chapters:[{lessons:[{id:"1-1"},{id:"1-2"}]}]}));
test("Completed questions distinguish zero, missing and unfinished scores",()=>{
  const save={packs:{foundations:{completed_lessons:["1-1","1-1"],scores:{
    "1-1":{correct:0,total:4},"1-2":{correct:3,total:4}}}}};
  const [a,b]=profile(index,save);
  assert.deepEqual([a.correct,a.attempted,b.attempted],[0,4,0]);
  assert.ok(visibleBadges(index,save).has("first_lesson"));
  assert.ok(!visibleBadges(index,save).has("pack_complete"));
  save.packs.foundations.completed_lessons.push("1-2");
  assert.ok(visibleBadges(index,save).has("pack_complete"));
  assert.ok(visibleBadges(index,save).has("chapter1_done"));
  assert.equal(save.badges,undefined);
});
test("Lesson and course milestones have exact thresholds",()=>{
  for(const n of [9,10,49,50]){
    const rows=milestones([{done:n,total:60}]);
    assert.equal(rows[0][1]>=rows[0][2],n>=10);
    assert.equal(rows[1][1]>=rows[1][2],n>=50);
  }
  for(const n of [2,3]){
    const [,done,target]=milestones(Array(n).fill({done:2,total:2}))[2];
    assert.equal(done>=target,n===3);
  }
});
test("Monday boundary, offline restore and duplicate purchases",()=>{
  const original={...newSave(),xp:60,insights:["returns-cost","returns-cost","campaign-test"]};
  logLesson(original,"foundations","1-1","2026-12-27",true);
  logLesson(original,"ec-growth","EC13.1","2026-12-28",true);
  logLesson(original,"store-floor","1-1","2026-12-28",false);
  const {save}=checkImport(JSON.parse(JSON.stringify(original)));
  assert.deepEqual(wallet(save),{balance:0,owned:new Set(["returns-cost"])});
  assert.equal(save.xp,60);
  const w=weekReport(save,"2026-12-28",["2026-12-27","2026-12-28","2027-01-03","2027-01-04",null]);
  assert.deepEqual(w,{start:"2026-12-28",end:"2027-01-03",active:1,runs:2,fresh:1,due:2,upcoming:1});
  assert.equal(weekReport(save,"2027-01-04",[]).runs,0);
});
