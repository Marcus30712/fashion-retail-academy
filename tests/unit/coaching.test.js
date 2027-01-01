import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { tracks } from "../../src/pack/tracks.js";
import { studyPath, correction, clue } from "../../src/pack/coaching.js";

const index = tracks.map(id=>{
  const read = file=>JSON.parse(readFileSync(new URL("../../data/packs/"+id+"/"+file,import.meta.url)));
  return {id,chapters:read("pack.json").chapters.map(c=>read(c.file))};
});
const lessons = index.flatMap(p=>p.chapters.flatMap(c=>c.lessons));

test("All lessons point forward in order and recall only earlier concepts",()=>{
  assert.equal(lessons.length,144);
  lessons.forEach((lesson,i)=>{
    const path=studyPath(index,lesson.id);
    assert.equal(path.next,lessons[i+1]);
    if (i) assert.ok(lessons.slice(0,i).includes(path.previous));
    else assert.equal(path.previous,undefined);
  });
  assert.equal(studyPath(index,"39-3").previous.id,"10-2");
});

test("Wrong responses across the core curriculum receive feedback using original indices",()=>{
  for(const lesson of lessons) for(const q of lesson.items) {
    if(q.type==="speak") continue;
    assert.ok(clue(q));
    const opts=q.options || q.chips;
    const responses=opts ? opts.map((_,i)=>i).filter(i=>i!==q.answer) :
      q.type==="truefalse" ? [!q.answer] : [(q.lines||q.pairs).map((_,i)=>i).reverse()];
    for(const r of responses) assert.doesNotMatch(correction(lesson,q,r),/undefined|null/);
    if(q.type==="choice") assert.equal(new Set(responses.map(r=>correction(lesson,q,r))).size,responses.length);
  }
});

import {steps,examples} from "../../src/pack/beginner.js";
import {traps} from "../../src/pack/choice-feedback.js";

test("Core support covers every distractor, module and recap with matching worked examples",()=>{
  let count=0,worked=0;
  for(const lesson of lessons){
    assert.equal(lesson.summary.length,3);
    assert.ok(examples[Number(lesson.id.split("-")[0])-1]);
    lesson.items.forEach((q,i)=>{
      if(q.type!=="choice") return;
      q.options.forEach((opt,j)=>{
        if(j===q.answer) return;
        assert.ok(traps[lesson.id]?.[opt],lesson.id+" "+opt);
        assert.equal(correction(lesson,q,j),traps[lesson.id][opt]);
        count++;
      });
      const lines=steps[lesson.id+":"+i]||steps[lesson.id];
      if(lines){assert.ok(lines.length>=2);worked++;}
    });
  }
  assert.equal(count,312);
  assert.equal(worked,Object.keys(steps).length);
  assert.equal(new Set(examples).size,48);
});
