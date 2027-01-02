import test from "node:test";
import assert from "node:assert/strict";
import { practiceProgress } from "../../src/pack/practiceProgress.js";
import { drills } from "../../src/pack/math.js";
import { visits } from "../../src/pack/service.js";
import { checkpoint } from "../../src/pack/seasons.js";
import { trade } from "../../src/pack/onlineStore.js";

test("tracked items ignore duplicate answers and prioritize a saved decision",()=>{
  const p=practiceProgress({mathSolved:[drills[0].id,drills[0].id,"invalid"],decisionRuns:{rush:[1]}});
  assert.equal(p.done,1);
  assert.equal(p.total,85);
  assert.equal(p.next.screen,"decisions");
  assert.equal(p.rows[0].params.index,1);
});

test("a completed visit can still need a perfect score",()=>{
  const serviceResults=Object.fromEntries(visits.slice(5,10).map((v,i)=>[v.name,[true,true,i!==2]]));
  const p=practiceProgress({serviceResults});
  assert.equal(p.done,5);
  assert.equal(p.badge.left,1);
  assert.equal(p.badge.params.index,7);
});

test("replaying the online season keeps credit and offers resume",()=>{
  const weeks=[];
  for(let i=0;i<4;i++) weeks.push(trade(weeks,{product:0,guide:false,channel:"Search",ads:0,buy:8,tier:1,express:false}));
  const save=checkpoint(checkpoint({},weeks),weeks);
  const p=practiceProgress(checkpoint(save,weeks.slice(0,2)));
  assert.equal(p.done,1);
  assert.equal(p.next.params.section,"onlineStore");
  assert.match(p.next.title,/Week 3/);
});
