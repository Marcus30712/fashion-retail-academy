import test from "node:test";
import assert from "node:assert/strict";
import {income,initial,project,defaults,events,replay,results,buyCost,demand,sum} from "../../src/pack/store.js";
import {extra,fields,evaluate} from "../../src/pack/formulas.js";
import {migrate} from "../../src/save/save.js";

test("All added formulas have consistent fields, worked results and safe denominators",()=>{
  assert.equal(evaluate(extra.find(r=>r[0]==="Break-even units"),["0.07","0.01"]).result,"7 units");
  const expected=[1000,100000,20,55,10,10,150,20,5,14,28,6000,35,500,20,30,240,80,20,1.5,20,3,5];
  extra.forEach((row,i)=>{
    assert.equal(fields(row).length,row[2].length);
    const inputs=row[2].map(String);
    assert.equal(evaluate(row,inputs).result,expected[i].toLocaleString("en-US")+(row[6]||""),row[0]);
    assert.ok(evaluate(row,["",...inputs.slice(1)]).error);
    if(row[1].includes("÷")&&!row[0].includes("MAE")) assert.ok(evaluate(row,[inputs[0],"0"]).error);
  });
});
test("P&L separates inventory investment from cost of sales",()=>{
  const r=income(110000,10000,45000,20000,25000);
  assert.equal(r.operating,10000);
  assert.equal(r.margin,10);
  assert.equal(income(0,0,0,20,30).margin,null);
  const p=defaults();
  p.order[0]=200;
  const state=project(initial(),p);
  const h=state.history[0];
  assert.equal(state.budget,28400);
  assert.equal(h.report.cost,buyCost(h.sold));
  assert.equal(buyCost(initial().stock)+1600,buyCost(state.stock)+h.report.cost);
});
test("Every incident can change strategy and safety is a separate gate",()=>{
  let state=initial();
  for(let i=0;i<4;i++) {
    const p=defaults();
    p.answers=events[i].map(e=>e[3]);
    for(let j=0;j<5;j++) {
      const variant=structuredClone(p);
      variant.answers[j]=1-variant.answers[j];
      const bad=project(state,variant);
      assert.deepEqual(bad.history[i].misses,[events[i][j][4]]);
      assert.equal(results(bad).safe,events[i][j][4]!=="safety");
    }
    state=project(state,p);
  }
  assert.ok(project(state,defaults()).error);
});
test("Four-week targets are reachable and survive backup migration",()=>{
  let state=initial();
  const plans=[];
  for(let i=0;i<4;i++){
    const p=defaults();
    p.price=2;
    p.hours[6]=40;
    p.answers=events[i].map(e=>e[3]);
    p.order=demand(i,2).map((q,j)=>Math.max(0,q-state.stock[j]));
    while(buyCost(p.order)>state.budget) p.order[p.order.findIndex(n=>n>0)]--;
    plans.push(p);
    state=project(state,p);
    assert.ok(state.budget>=0 && state.stock.every(n=>n>=0));
  }
  const totals=results(state);
  assert.equal(totals.grade,"S");
  assert.ok(totals.safe && totals.report.net>=100000 && totals.report.margin>=10);
  assert.equal(totals.report.operating,sum(state.history.map(h=>h.report.operating)));
  assert.deepEqual(replay(migrate({storePlans:plans}).storePlans),state);
  for(const invalid of [null,[],[defaults()],[{...plans[0],hours:[100]}],[{...plans[0],order:Array(8).fill(500)}]])
    assert.deepEqual(replay(invalid),initial());
});

test("Demand lost to staffing and inventory never overlaps, even after replay",()=>{
  for(const hours of [200,220]) for(const order of [0,30]){
    const plan=defaults();
    plan.answers=events[0].map(e=>e[3]);
    plan.hours[6]+=hours-200;
    plan.order.fill(order);
    const h=replay([plan]).history[0];
    assert.equal(h.staffingLoss+h.stockLoss,h.lost);
    assert.equal(h.lost+sum(h.sold),sum(h.requests));
    assert.equal(h.staffingLoss>0,hours<220);
    assert.equal(h.stockLoss>0,order===0);
  }
});
