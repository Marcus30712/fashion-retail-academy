import test from "node:test";
import assert from "node:assert/strict";
import {visits, serviceReport} from "../../src/pack/service.js";
import {newSave} from "../../src/save/save.js";
import {checkImport} from "../../src/save/importsave.js";

test("All 15 service visits support eight complete conversations", () => {
  assert.equal(new Set(visits.map(v=>v.name)).size,15);
  for (const visit of visits) {
    assert.equal(visit.turns.length,3);
    const counts = [0,0,0,0];
    for (let path=0;path<8;path++) {
      let score=0;
      visit.turns.forEach((t,i)=>{
        const pick=path>>i&1;
        assert.ok(t.choices[pick].every(x=>x.trim()) && t.coach.trim());
        score+=Number(t.best===pick);
      });
      counts[score]++;
    }
    assert.deepEqual(counts,[1,3,3,1]);
  }
});
test("Service scores survive backup and ignore malformed entries",()=>{
  const save = {...newSave(),serviceResults:{Maya:[true,false,true],Sam:[1,1,1]}};
  const report=serviceReport(checkImport(save).save);
  assert.equal(report.completed,1);
  assert.deepEqual(report.scores,[1,0,1]);
});
