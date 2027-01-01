import test from "node:test";
import assert from "node:assert/strict";
import { termsFor } from "../../src/ui/terms.js";

test("Course terms use whole words and keep the worked example for aliases", () => {
  const lesson = { items: [{pairs: [["Units per transaction", "Items per sale."], ["Hold", "Reservation."]]}] };
  assert.deepEqual(termsFor(lesson, "Retailers wait for a household."), []);
  const matches = termsFor(lesson, "Hold. Units per transaction (UPT).");
  assert.deepEqual(matches.map(([name]) => name), ["UPT", "Hold"]);
  assert.match(matches[0][1], /1\.5/);
  assert.equal(termsFor(lesson, "Point-of-sale")[0][0], "POS");
});

import { readFileSync } from "node:fs";
import { tracks } from "../../src/pack/tracks.js";

test("Every published lesson has a term available in its notes", () => {
  for (const pack of [...tracks, "store-floor"]) {
    const read = file => JSON.parse(readFileSync(new URL("../../data/packs/" + pack + "/" + file, import.meta.url)));
    for (const chapter of read("pack.json").chapters)
      for (const lesson of read(chapter.file).lessons)
        assert.ok(lesson.cards.some(card => termsFor(lesson, card.say).length), pack + " " + lesson.id);
  }
});
