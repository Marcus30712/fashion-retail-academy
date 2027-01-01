import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { tracks } from "../../src/pack/tracks.js";
import { levels } from "../../src/pack/roadmap.js";
import { judge } from "../../src/lesson/judge.js";
import { shifts, runShift } from "../../src/pack/shift.js";

test("All core lessons align with the roadmap and every scored item accepts one key", () => {
  let graded = 0, oral = 0;
  for (const [level, pack] of tracks.entries()) {
    const read = file => JSON.parse(readFileSync(new URL("../../data/packs/" + pack + "/" + file, import.meta.url)));
    const meta = read("pack.json");
    const lessons = meta.chapters.flatMap(c => read(c.file).lessons);
    assert.deepEqual(lessons.map(l => [l.id,l.title]),levels[level].modules.flatMap(m =>
      m.lessons.map((title,i) => [m.id + "-" + (i+1),title])));
    for (const lesson of lessons) for (const item of lesson.items) {
      const tag = lesson.id + " " + item.type;
      if (item.type === "speak") {
        assert.ok(item.keys.length && item.model.trim(),tag);
        oral++;
        continue;
      }
      graded++;
      const list = item.lines || item.pairs;
      if (list) {
        const order = list.map((_,i) => i);
        assert.ok(judge(item,order),tag);
        for (let i=1; i<order.length; i++) {
          const swap = [...order];
          [swap[i-1],swap[i]] = [swap[i],swap[i-1]];
          assert.equal(judge(item,swap),false,tag);
        }
      } else {
        const choices = item.options || item.chips;
        const answers = choices ? choices.map((_,i) => i) : [true,false];
        if (choices) assert.equal(new Set(choices).size,choices.length,tag);
        assert.deepEqual(answers.filter(x => judge(item,x)),[item.answer],tag);
        if (item.chips) assert.ok(lesson.cards.some(c => c.say.toLowerCase().includes(item.chips[item.answer].toLowerCase())),tag);
      }
    }
  }
  assert.deepEqual([graded,oral],[720,144]);
});

test("Harbor Hall reconciles inventory, revenue, expenses and targets on all 243 paths", () => {
  for (let path=0;path<243;path++) {
    const picks = shifts.map((_,i) => Math.floor(path / 3**i)%3);
    const result = runShift(picks);
    let stock=32, sales=0, fees=0, sold=0;
    shifts.forEach((shift,i) => {
      const option = shift.options[picks[i]];
      stock += option.supply ?? 0;
      const units = Math.min(stock,option.demand ?? shift.demand,option.capacity ?? 10);
      sold += units;
      stock -= units;
      fees += option.fee ?? 0;
      sales += units * (option.price ?? 50);
    });
    assert.deepEqual([result.stock,result.sales,result.profit],[stock,sales,sales-20*sold-700-fees]);
    assert.equal(result.success,result.profit>=600 && result.team>=75 && result.guests>=75);
  }
});

import { studies } from "../../src/pack/studies.js";
import { cases } from "../../src/reward/insights.js";
import { drills } from "../../src/pack/math.js";

test("Worked retail examples reconcile with the stated scenarios", () => {
  const answers = Object.fromEntries(studies.map(s => [s.id,s.options[s.answer].join(" ")]));
  assert.match(answers.coats,new RegExp("Move " + (2*10-6) + " coats"));
  const traffic = studies.find(s => s.id === "traffic");
  const [visitsA, salesA, visitsB, salesB, ticket] = traffic.brief.match(/\d+/g).map(Number);
  assert.ok(visitsB > visitsA && salesB < salesA);
  for (const [visits, sales] of [[visitsA,salesA],[visitsB,salesB]]) {
    assert.ok(answers.traffic.includes(sales + " ÷ " + visits + " (" + sales / visits * 100 + "%)"));
  }
  assert.ok(answers.traffic.includes("$" + (salesA - salesB) * ticket));
  assert.ok(answers.bundle.includes((12/40*100) + "% to " + (15/60*100) + "%"));
  assert.ok(answers.display.includes("$" + (45+12)));
  assert.ok(answers.trial.includes(44/50*100 + "%"));
  const insights = Object.fromEntries(cases.map(([id,,,question,answer]) => {
    assert.ok(question.trim() && answer.trim());
    return [id,answer];
  }));
  const expected = {
    margin: 10*(100-60)/(100*.8-60), "pop-up": 40*(50-30)-600,
    returns: (3500-175)-(4000-800), freight: 50*18+150-50*20,
    pilot: (1300-1000)-(1200-1000), "display-test": 80/500*100
  };
  for (const [id,value] of Object.entries(expected)) assert.ok(insights[id].includes(String(value)),id);
  assert.deepEqual(drills.map(d=>d.answer),[
    30/120*100,45/30,1260/30,(920-800)/800*100,(1500-960)/3,
    720-432,100-60,(70-40)/40*100,100*.8*.9,Math.ceil(310/20),
    52/80*100,54/12,6*4+8,36000/9000,18000/12000
  ]);
});
