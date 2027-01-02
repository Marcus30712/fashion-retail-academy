import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { digitalTracks } from "../../src/pack/tracks.js";
import { digitalBadges } from "../../src/reward/digital.js";
import { digitalGuides } from "../../src/ui/digitalGuides.js";

function progress() {
  const packs = {};
  for (const slug of digitalTracks) {
    const read = file => JSON.parse(readFileSync(new URL("../../data/packs/" + slug + "/" + file, import.meta.url)));
    packs[slug] = {completed_lessons:read("pack.json").chapters.flatMap(c => read(c.file).lessons.map(l => l.id))};
  }
  return {packs, xp: 105};
}

test("Digital milestones derive from original saves without awarding XP or duplicating badges", () => {
  const save = progress();
  const before = structuredClone(save);
  const awards = digitalBadges(save);
  assert.equal(awards.length, 6);
  assert.ok(awards.every(a => a.earned));
  assert.deepEqual(awards.map(a => a.count), [18,18,18,18,12,72]);
  assert.deepEqual(digitalBadges(save), awards);
  assert.deepEqual(save, before);
  assert.ok(digitalBadges({}).every(a => !a.earned));
});

test("A missing fulfillment lesson cannot be replaced by duplicates or a different course", () => {
  const save = progress();
  const ids = save.packs["ec-operations"].completed_lessons;
  ids.splice(ids.indexOf("EC12.3"), 1, "EC12.2", "unknown");
  save.packs["ec-growth"].completed_lessons.push("EC12.3");
  assert.deepEqual(digitalBadges(save).map(a => a.count), [18,17,18,18,11,71]);
  assert.deepEqual(digitalBadges(save).map(a => a.earned), [true,false,true,true,false,false]);
});

test("Each interactive guide links to its published digital lesson", () => {
  const {packs} = progress();
  assert.equal(new Set(digitalGuides.map(g => g[1])).size, 6);
  for (const [slug,id] of digitalGuides) assert.ok(packs[slug].completed_lessons.includes(id));
});
