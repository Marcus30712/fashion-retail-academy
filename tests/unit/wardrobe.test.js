import { test } from "node:test";
import assert from "node:assert/strict";
import { collection, catalog, wardrobe, dress } from "../../src/reward/wardrobe.js";
import { newSave, migrate } from "../../src/save/save.js";

test("Existing XP funds both slots without decreasing progress", () => {
  const save = { ...newSave(), xp: 20 };
  const next = dress(dress(save, "academy", true), "tape", true);
  assert.equal(next.xp, 20);
  assert.equal(wardrobe(next).balance, 0);
  assert.deepEqual(next.levels, save.levels);
  assert.deepEqual(wardrobe(migrate(next)), wardrobe(next));
  assert.equal(wardrobe(save).balance, 20);
  const reset = dress(dress(next, "classic"), "none");
  assert.equal(wardrobe(dress(reset, "academy", true)).balance, 0);
  assert.equal(wardrobe(reset).accessory, "none");
  assert.equal(wardrobe({ ...reset, xp: 25 }).balance, 5);
});

test("Unowned, invalid, duplicate and unaffordable items cannot overspend", () => {
  const save = { xp: 15 };
  assert.equal(dress(save, "academy"), save);
  assert.equal(dress(save, "buyer", true), save);
  assert.equal(dress(save, "fake", true), save);
  const w = wardrobe({ ...save, wardrobe: { owned: ["camera", "camera", "academy", "fake"], outfit: "camera" } });
  assert.equal(w.balance, 0);
  assert.equal(w.outfit, "classic");
  assert.equal(w.owned.size, 3);
});

test("Every paid item can be unlocked and equipped exactly once", () => {
  assert.equal(new Set(catalog.map(i => i.id)).size, 19);
  for (const it of catalog.filter(i => i.cost)) {
    const save = dress({ xp: it.cost }, it.id, true);
    assert.equal(wardrobe(save)[it.slot], it.id);
    assert.equal(wardrobe(dress(save, it.id, true)).balance, 0);
  }
});

test("Graduation checks six distinct lessons and preserves old purchases", () => {
  const done = ["1-1", "2-1", "3-1", "4-1", "5-1", "5-1"];
  const save = { xp: 100, packs: { "store-floor": { completed_lessons: done } },
    wardrobe: { owned: ["honors", "academy"], outfit: "academy" } };
  assert.equal(dress(save, "honors", true), save);
  assert.equal(wardrobe(save).owned.has("honors"), false);
  done.push("5-2");
  assert.equal(wardrobe(save).outfit, "academy");
  const w = wardrobe(dress(save, "honors"));
  assert.equal(w.outfit, "honors");
  assert.equal(w.balance, 85);
  assert.equal(collection(w, "outfit").count, 2);
  assert.equal(collection(w, "accessory").next.cost, 5);
});
