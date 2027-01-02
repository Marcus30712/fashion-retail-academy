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

import { checkpoint, seasons, seasonAwards } from "../../src/pack/seasons.js";

test("checkpoints resume without counting unfinished seasons",()=>{
  const saved = checkpoint({xp:70},[trade([],launch)]);
  assert.equal(saved.xp,70);
  assert.equal(seasons(saved).active.length,1);
  assert.equal(seasonAwards(saved).some(a=>a[2]),false);
  saved.storeSeasons.active[0].tier=10;
  assert.deepEqual(seasons(saved).active,[]);
});

test("best season and awards survive rolling history and negative scores",()=>{
  let save = {};
  for(let i=0;i<12;i++){
    const weeks=[];
    for(let j=0;j<4;j++) weeks.push(trade(weeks,{...launch,product:1,guide:true,buy:i?0:32}));
    save=checkpoint(save,weeks);
  }
  const {active,reports,best}=seasons(JSON.parse(JSON.stringify(save)));
  assert.equal(active.length,0);
  assert.equal(reports.length,10);
  assert.equal(score(reports[0]).contribution,-200);
  assert.ok(score(best).contribution>400);
  assert.ok(seasonAwards(save).every(a=>a[2]));
});
