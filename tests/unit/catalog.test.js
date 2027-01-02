import test from "node:test";
import assert from "node:assert/strict";
import { catalog } from "../../src/pack/catalog.js";

test("Catalog scopes progress to published lessons per course, including future releases", () => {
  const index = ["store-floor", "ec-omnichannel", "foundations"].map(id =>
    ({ id, chapters: [{ lessons: [{ id: "1-1" }, { id: "1-2" }] }] }));
  const save = { packs: {
    "ec-omnichannel": { completed_lessons: ["1-1", "1-1", "removed"] },
    "store-floor": { completed_lessons: ["1-1"] },
    "ec-growth": { completed_lessons: ["1-2"] }
  } };
  const stats = catalog(index, save);
  assert.deepEqual(stats.groups.map(g => [g.key, g.done]), [["core",0],["digital",1],["bonus",1]]);
  assert.deepEqual([stats.count, stats.modules, stats.chapters, stats.done, stats.total], [3,2,1,2,6]);
});
