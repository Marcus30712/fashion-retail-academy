import test from "node:test";
import assert from "node:assert/strict";
import { wallet } from "../../src/reward/insights.js";
import { checkImport } from "../../src/save/importsave.js";
import { newSave } from "../../src/save/save.js";

test("Backup preserves archived purchases and charges each valid insight once", () => {
  const before = { ...newSave(), xp: 80, wardrobe: { owned: ["academy"] }, insights: ["fit", "fit", "unknown", "margin"] };
  const { save } = checkImport(JSON.parse(JSON.stringify(before)));
  assert.deepEqual(save.wardrobe, before.wardrobe);
  assert.deepEqual(wallet(save), { balance: 0, owned: new Set(["fit", "margin"]) });
  assert.equal(save.xp, 80);
});
