import test from "node:test";
import assert from "node:assert/strict";
import {weekly,priorities} from "../../src/pack/personal.js";

test("Rolling weeks separate repeats, ignore future and invalid days across New Year",()=>{
  const day={runs:3,fresh:2};
  const save={lessonDays:{"2026-12-20":day,"2026-12-21":day,"2026-12-28":day,
    "2027-01-03":day,"2027-01-04":day,"2027-01-02":{runs:1,fresh:2}}};
  assert.deepEqual(weekly(save,"2027-01-03"),{
    current:{start:"2026-12-28",runs:6,fresh:4,repeats:2,active:2},
    previous:{start:"2026-12-21",runs:3,fresh:2,repeats:1,active:1}});
  assert.equal(weekly({},"2027-01-03").current.active,0);
});

test("Outstanding questions prioritize due work and keep review references",()=>{
  const due="2027-03-01",prompt='["match"]';
  const first={due,prompt}, later={due:"2027-03-02",prompt:'["order"]'};
  const groups=priorities([later,later,first,{due:null,prompt},{due,prompt:"broken"}],due);
  assert.deepEqual(groups.map(g=>[g.label,g.due]),[["Matching",1],["Sequencing",0]]);
  assert.equal(groups[0].items[0],first);
});
