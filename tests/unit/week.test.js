import test from "node:test";
import assert from "node:assert/strict";
import {weeks,runWeek,record} from "../../src/pack/week.js";
import {newSave} from "../../src/save/save.js";
import {checkImport} from "../../src/save/importsave.js";
for(const w of weeks) test(w.title+" · 32 paths",()=>{
 let wins=0;
 for(let mask=0;mask<32;mask++){
  const picks=Array.from({length:5},(_,i)=>(mask>>i)&1);
  const s=runWeek(w,picks);
  let qty=w.opening.reduce((a,b)=>a+b), profit=0, guests=w.start, team=w.start;
  for(const row of s.log){
   if(w.opening.length===1)qty+=row.transfer;
   qty-=row.sold;
   assert.equal(row.branches.reduce((a,b)=>a+b.left,0),qty);
   row.branches.forEach((b,i)=>{
    assert.ok(b.left>=0);
    assert.equal(b.requests,row.option.volume[i]+Number(guests>=80));
    assert.ok(b.units<=b.requests-Number(team<72));
   });
   profit+=row.sold*(w.price-row.option.cut-w.cost)-row.option.fee;
   guests=row.guests;team=row.team;
  }
  assert.equal(s.profit,profit);
  if(s.success)wins++;
 }
 assert.equal(wins, {affordable:23,premium:15,luxury:10,regional:5}[w.id]);
 console.log(w.title,wins);
});
test("Resume with the earlier result after backup",()=>{
 const r={active:[1,0],report:[0,1,1,0,0]};
 const {save}=checkImport({...newSave(),simWeeks:{regional:r}});
 assert.deepEqual(record(save,weeks[3]),r);
});
