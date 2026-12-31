import test from "node:test";
import assert from "node:assert/strict";
import { decisions, evaluate, history } from "../../src/pack/decisions.js";
import { checkImport } from "../../src/save/importsave.js";
import { newSave } from "../../src/save/save.js";

test("All 40 shift paths reconcile stock, sales, profit and satisfaction", () => {
  const profits = [[160,130,145,135],[290,255,330,300],[155,150,200,200],[240,200,235,225],
    [375,320,390,320],[180,150,175,180],[335,315,355,295],[500,450,325,425],[190,170,190,175],[395,315,490,420]];
  assert.equal(new Set(decisions.map(s => s.id)).size, 10);
  decisions.forEach((s, i) => {
    const outcomes = new Set();
    assert.notDeepEqual(s.options[0].next, s.options[1].next);
    for (const first of [0,1]) for (const second of [0,1]) {
      const r = evaluate(s, [first, second]);
      const [a,b] = r.log;
      assert.equal(r.options.length, 0);
      assert.equal(r.stock, s.stock-a.units-b.units);
      assert.ok(r.stock >= 0);
      assert.equal(r.profit, profits[i][2*first+second]);
      assert.equal(r.sales, r.profit+(a.units+b.units)*s.cost+a.fee+b.fee);
      for (const key of ["guests","team"]) {
        assert.equal(r[key], 75+a[key]+b[key]);
        assert.ok(r[key] >= 0 && r[key] <= 100);
      }
      outcomes.add(r.goals.every(g => g[1]));
    }
    assert.equal(outcomes.size, 2);
  });
});

test("Backup retains valid decision paths and rejects unknown or invalid paths", () => {
  const { save } = checkImport({...newSave(), decisionRuns: { rush:[0], rain:[1,0], unknown:[1], fit:[2], event:[1,1,1] }});
  assert.deepEqual(history(save), { rush:[0], rain:[1,0] });
});
