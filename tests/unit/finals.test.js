import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {finals,skills} from "../../src/pack/finals.js";
import {courseGroups} from "../../src/pack/tracks.js";
import {extra,evaluate} from "../../src/pack/formulas.js";
import {drills} from "../../src/pack/math.js";
import {termsFor} from "../../src/ui/terms.js";

test("All course checks link each scored skill to a local lesson",()=>{
  const ids=courseGroups.flatMap(g=>g.ids);
  assert.deepEqual(Object.keys(finals).sort(),ids.sort());
  for(const id of ids){
    const read=f=>JSON.parse(readFileSync(new URL("../../data/packs/"+id+"/"+f,import.meta.url)));
    const lessons=read("pack.json").chapters.flatMap(c=>read(c.file).lessons);
    const [title,brief,...rows]=finals[id];
    assert.ok(title && brief);
    assert.equal(rows.length,skills.length);
    for(const [ref,q,key,other,why] of rows){
      assert.ok(lessons.some(l=>l.id===ref),id+" "+ref);
      assert.ok(q && key && other && key!==other && why);
    }
  }
});
test("Retail Math worked answers and formula examples",()=>{
  assert.deepEqual(drills.map(d=>d.answer),[25,1.5,42,15,180,288,40,75,72,16,65,4.5,32,4,1.5]);
  const row=extra.find(r=>r[0]==="Break-even units");
  for(const value of ["0","-2"]) assert.match(evaluate(row,["325",value]).error,/No sales volume/);
  assert.equal(evaluate(row,["325","20"]).result,"17 units");
  for(const d of drills) assert.ok(d.steps && d.unit && d.formula);
});
test("Margin and markup refer to different denominators",()=>{
  const terms=new Map(termsFor({items:[]},"Compare gross margin and markup."));
  assert.match(terms.get("Gross margin rate"),/net sales/);
  assert.match(terms.get("Markup rate"),/product cost/);
});
