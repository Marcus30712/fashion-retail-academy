import test from "node:test";
import assert from "node:assert/strict";
import {activity} from "../../src/pack/activity.js";
import {newSave} from "../../src/save/save.js";
import {finishLesson} from "../../src/reward/finish.js";
import {checkImport} from "../../src/save/importsave.js";

test("Calendar counts replays, skips bonus lessons and estimates only from new core lessons",()=>{
  let save=newSave();
  const finish=(id,day,pack="foundations")=>{
    save=finishLesson(save,pack,{lessonId:id},new Date(2026,11,day,12)).save;
  };
  finish("1-1",28);
  finish("1-2",29);
  finish("1-3",31);
  finish("1-3",32);
  finish("1-1",32,"store-floor");
  assert.equal(activity(save,"2027-01-01",3).estimate,null);
  const result=activity(checkImport(save).save,"2027-01-03",3);
  assert.equal(result.week,4);
  assert.equal(result.month,1);
  assert.equal(result.estimate,"2027-01-10");
  assert.equal(activity(save,"2027-01-04",3).week,0);
  assert.equal(activity(save,"2027-02-14",3).estimate,null);
});
