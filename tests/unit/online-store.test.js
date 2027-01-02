import test from "node:test";
import assert from "node:assert/strict";
import { simulate } from "../../src/pack/onlineStore.js";

const base = {product:0, detailed:false, tier:1, ads:50, stock:16};

test("unsold stock ties up cash but is not a sale expense", () => {
  const r = simulate(base);
  assert.equal(r.tied,10);
  assert.equal(r.contribution,70);
  assert.equal(simulate({...base,stock:32}).contribution,70);
});

test("stock caps sales even when ads drive more traffic", () => {
  const r = simulate({...base,stock:8,ads:100,tier:0});
  assert.equal(r.missed,24);
  assert.equal(r.contribution,-84);
});

test("a size guide adds one point of intent", () => {
  const r = simulate({...base,product:1,detailed:true});
  assert.equal(r.sold,15);
  assert.equal(r.contribution,205);
  assert.equal(r.missed,0);
});

import { trade, score } from "../../src/pack/onlineStore.js";

const launch = {product:0,tier:1,guide:false,channel:"Search",ads:50,buy:16,express:false};

test("refunds reverse product cost but retain shipping and check fees",()=>{
  const first=trade([],launch);
  assert.equal(first.sold,16);
  assert.equal(first.refund,44);
  assert.equal(first.contribution,14*12-64-2-50);
  assert.equal(trade([first],{...launch,buy:0}).sold,0);
  const fast=trade([],{...launch,express:true});
  assert.equal(fast.contribution,first.contribution-4);
  assert.equal(trade([fast],{...launch,buy:0}).sold,2);
});

test("season balances inventory and cash across both channels",()=>{
  const weeks=[];
  for(let i=0;i<4;i++) weeks.push(trade(weeks,{...launch,channel:i%2?"Social":"Search",express:i<2}));
  const s=score(weeks);
  assert.equal(s.tied,(64-s.sold+s.returned)*10);
  assert.equal(s.net,s.sold*22-s.refunds);
  assert.equal(s.contribution,s.net-(s.sold-s.returned)*10-s.sold*4-200-
    weeks.reduce((n,w)=>n+w.returned*(w.express?3:1),0));
});
