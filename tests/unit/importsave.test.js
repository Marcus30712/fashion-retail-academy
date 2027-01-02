// 저장 가져오기 검사와 확인 창 요약
import { test } from "node:test";
import assert from "node:assert/strict";
import { newSave, packProgress } from "../../src/save/save.js";
import { checkImport, importCompare, NOT_SAVE_TEXT, notSaveText } from "../../src/save/importsave.js";
import { DAILY_GOALS } from "../../src/core/rules.js";

test("import: arbitrary JSON is not a save file", () => {
  for (const raw of [{ hello: "world", xp: "lots" }, { xp: 5 }, { foo: 1 }, [1, 2], 3, "x", null, {}]) {
    const r = checkImport(raw);
    assert.equal(r.ok, false, JSON.stringify(raw));
    assert.equal(typeof r.reason, "string");
  }
});

test("import: error copy is generic and does not name the source app", () => {
  assert.equal(NOT_SAVE_TEXT.startsWith("저장 파일이 아니에요"), true);
  assert.equal(notSaveText(), NOT_SAVE_TEXT);
  assert.doesNotMatch(NOT_SAVE_TEXT, /리아|파이썬|python/i);
});

test("import: saveVer number or packs object plus a known key is accepted", () => {
  assert.equal(checkImport({ saveVer: 1, xp: 10 }).ok, true);
  assert.equal(checkImport({ packs: {}, xp: 10 }).ok, true);
  assert.equal(checkImport({ packs: {} }).ok, true);
  assert.equal(checkImport(newSave()).ok, true);
  assert.equal(checkImport({ saveVer: "1", xp: 10 }).ok, false);
  assert.equal(checkImport({ saveVer: 1 }).ok, false);
  assert.equal(checkImport({ packs: [], xp: 3 }).ok, false);
  assert.equal(checkImport({ packs: "a", xp: 3 }).ok, false);
});

test("import: ok result carries a migrated save", () => {
  const r = checkImport({ saveVer: 1, xp: "30", packs: { a: { completed_lessons: ["1-1", 4] } } });
  assert.equal(r.ok, true);
  assert.equal(r.save.xp, 30);
  assert.deepEqual(r.save.packs.a.completed_lessons, ["1-1"]);
  assert.deepEqual(r.save.settings.dailyGoal, 20);
  assert.equal(DAILY_GOALS.includes(r.save.settings.dailyGoal), true);
});

test("importCompare: warns when fewer lessons are done than now", () => {
  const cur = newSave(); cur.xp = 90;
  packProgress(cur, "a").completed_lessons.push("1-1", "1-2");
  packProgress(cur, "b").completed_lessons.push("1-1");
  const next = newSave(); next.xp = 20;
  packProgress(next, "a").completed_lessons.push("1-1");
  const c = importCompare(cur, next);
  assert.equal(c.fewerLessons, 2);
  assert.equal(c.warn, "지금보다 끝낸 레슨이 2개 적어요");
  assert.match(c.summary, /끝낸 레슨 1개, XP 20/);
  assert.doesNotMatch(c.summary, /바이트/);
  const same = importCompare(cur, { ...cur, xp: 100 });
  assert.equal(same.fewerLessons, 0);
  assert.equal(same.warn, null);
});

test("importCompare: tolerates odd input", () => {
  const c = importCompare(null, { xp: "x", packs: [] });
  assert.equal(c.fewerLessons, 0);
  assert.match(c.summary, /끝낸 레슨 0개, XP 0/);
});

import { checkAcademyBackup } from "../../src/save/importsave.js";

test("Academy restore rejects unrelated, incomplete and newer backups", () => {
  const read = raw => checkAcademyBackup(raw, ["foundations"]);
  const old = newSave();
  packProgress(old, "foundations").completed_lessons.push("1-1");
  assert.deepEqual(read(old).save.packs.foundations.completed_lessons, ["1-1"]);
  assert.ok(read({...old,product:"fashion-retail-academy"}).ok);
  for (const data of [{packs:{}},{xp:0,packs:{}},{...old,xp:-1},{...old,saveVer:999},
    {...old,product:"other"},{...old,packs:{foreign:old.packs.foundations}},
    {...old,packs:{foundations:{completed_lessons:3}}}]) assert.equal(read(data).ok,false);
});

import {defaults} from "../../src/pack/store.js";

test("A broken store history cannot silently reset the simulation on restore",()=>{
  const read=storePlans=>checkAcademyBackup({...newSave(),storePlans},["foundations"]);
  const posted={...defaults(),answers:[0,0,1,0,1]};
  assert.deepEqual(read([posted]).save.storePlans,[posted]);
  for(const plans of [null,{},[defaults()],[posted,null],Array(5).fill(posted)])
    assert.equal(read(plans).ok,false);
});

import { checkpoint } from "../../src/pack/seasons.js";
import { trade } from "../../src/pack/onlineStore.js";

test("academy backups preserve active weeks and refuse broken season histories",()=>{
  const read = raw => checkAcademyBackup(raw,["foundations"]);
  const weeks=[];
  for(let i=0;i<4;i++) weeks.push(trade(weeks,{product:0,tier:1,guide:true,buy:16,channel:"Social",ads:50,express:false}));
  const raw=checkpoint(checkpoint(newSave(),weeks),weeks.slice(0,2));
  assert.deepEqual(read(raw).save.storeSeasons,raw.storeSeasons);
  const data=raw.storeSeasons;
  for(const change of [{active:[null]}, {active:weeks}, {best:[]}, {reports:[[]]},
    {reports:[weeks.slice(1)]}, {filled:"yes"}, {active:[weeks[0],{...weeks[1],product:1}]}]){
    assert.equal(read({...raw,storeSeasons:{...data,...change}}).ok,false);
  }
});
