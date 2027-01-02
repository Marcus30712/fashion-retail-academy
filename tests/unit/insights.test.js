import test from "node:test";
import assert from "node:assert/strict";
import { cases, wallet } from "../../src/reward/insights.js";
import { checkImport } from "../../src/save/importsave.js";
import { newSave } from "../../src/save/save.js";

test("Backup preserves archived purchases and charges each valid insight once", () => {
  const before = { ...newSave(), xp: 80, wardrobe: { owned: ["academy"] }, insights: ["fit", "fit", "unknown", "margin"] };
  const { save } = checkImport(JSON.parse(JSON.stringify(before)));
  assert.deepEqual(save.wardrobe, before.wardrobe);
  assert.deepEqual(wallet(save), { balance: 0, owned: new Set(["fit", "margin"]) });
  assert.equal(save.xp, 80);
});

test("All eighteen insights retain the five original prices and survive a backup", () => {
  assert.deepEqual(cases.slice(0, 5).map(([id, price]) => [id, price]),
    [["fit",30],["stock",50],["margin",50],["queue",100],["pop-up",200]]);
  const ids = cases.map(([id]) => id);
  assert.equal(new Set(ids).size, 18);
  const xp = cases.reduce((sum, c) => sum + c[1], 0);
  const {save} = checkImport({...newSave(), xp, insights:ids, simWeeks:{luxury:{active:[0,1]}}});
  assert.equal(wallet(save).balance, 0);
  assert.equal(wallet(save).owned.size, 18);
  assert.deepEqual(save.simWeeks.luxury.active,[0,1]);
  assert.equal(save.xp,xp);
});
