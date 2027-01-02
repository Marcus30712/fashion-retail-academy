import test from "node:test";
import assert from "node:assert/strict";
import {lastUnit,projection,seasonPlan,compare,baseline} from "../../src/pack/buyingLab.js";

test("Only the accepted channel may ship and a canceled claim stays closed",()=>{
  for(const [a,b] of [["Store","Web"],["Web","Store"]]){
    const events=[["hold",a],["hold",b],["ship",b]];
    assert.equal(lastUnit(events).held,a);
    events.push(["cancel",a],["hold",b],["cancel",a]);
    assert.equal(lastUnit(events).held,b);
    events.push(["ship",b],["ship",b],["hold",a]);
    const s=lastUnit(events);
    assert.equal(s.sold,b);
    assert.equal(s.released,1);
    assert.equal(s.free,0);
  }
});
test("Order threshold includes four, confirmed stock counts once",()=>{
  const events=[["hold","Store"]];
  assert.deepEqual(projection(0,0,events),{free:4,projected:4,order:4});
  assert.equal(projection(2,1,events).order,0);
  assert.equal(projection(2,2,events).order,4);
  events.push(["cancel","Store"],["cancel","Store"]);
  assert.equal(projection(0,0,events).order,0);
});
test("Reconcile all plan combinations including recovery and reverse logistics",()=>{
  for(const buy of [6,8,10,12,14,16]) for(const refill of [true,false])
    for(const recovery of [0,5,12]) for(const price of [24,30,36]){
      const s=seasonPlan(buy,refill,recovery,price);
      assert.equal(s.sold+s.missed,14);
      assert.equal(s.closing+s.sold-1,buy+s.delivery);
      assert.equal(s.profit,s.gross-price-s.cost-s.charges-45);
      assert.equal(s.inventory+s.cost,12*(buy+s.delivery));
      assert.equal(s.outlook,s.net-s.charges-45-(buy+s.delivery)*12+s.closing*recovery);
    }
  assert.equal(baseline.contribution,142);
  assert.deepEqual(compare(baseline),[0,0,0]);
  assert.deepEqual(compare(seasonPlan(10,true,5,30)),[2,26,-2]);
});
