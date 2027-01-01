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
