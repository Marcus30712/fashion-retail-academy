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

test("Regional quotes respect stock at the start of day four", () => {
  const regional = weeks.find(w => w.id === "regional");
  for (const [prefix, units] of [[[1,0,1],0], [[1,1,1],1], [[0,0,0],3]]) {
    const day = runWeek(regional,[...prefix,0]).log[3];
    assert.equal(day.transfer, -units || 0);
    assert.equal(day.option.fee,12);
    assert.ok(day.label.includes(units ? "Move " + units + " from South to North" : "no stock to transfer"));
  }
});

test("Every weekly path reconciles each branch and all three targets", () => {
  for (const week of weeks) for (let mask=0; mask<32; mask++) {
    const picks = [...week.days.keys()].map(i => (mask >> i) & 1);
    const result = runWeek(week,picks);
    let guest=week.start, team=week.start, sales=0, fees=0, sold=0;
    const stock=[...week.opening];
    const cap=n=>Math.min(100,Math.max(0,n));
    result.log.forEach((r,d) => {
      const o=week.days[d].options[picks[d]];
      if (stock.length === 1) stock[0]+=o.move;
      else {
        const source=o.move<0?1:0;
        const quantity=Math.min(stock[source],Math.abs(o.move));
        stock[source]-=quantity;
        stock[1-source]+=quantity;
      }
      let missed=0;
      o.volume.forEach((v,j) => {
        const requests=v+Number(guest>=80);
        const units=Math.min(stock[j],requests-Number(team<72));
        stock[j]-=units;
        assert.deepEqual(r.branches[j],{requests,units,left:stock[j]});
        missed+=requests-units;
        sold+=units;
        sales+=units*(week.price-o.cut);
      });
      fees+=o.fee;
      guest=cap(guest+o.guests-2*missed);
      team=cap(team+o.team);
    });
    const profit=sales-sold*week.cost-fees;
    assert.deepEqual([result.sales,result.profit,result.guests,result.team],[sales,profit,guest,team]);
    assert.equal(result.success,profit>=week.target && guest>=week.guestGoal && team>=75);
  }
});
