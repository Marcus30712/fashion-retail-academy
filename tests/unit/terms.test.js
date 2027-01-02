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

import { starterTerms } from "../../src/pack/academy.js";

test("Every starter example is reachable in its linked lesson", () => {
  const lessons = new Map();
  for (const pack of [...tracks, "store-floor"]) {
    const read = file => JSON.parse(readFileSync(new URL("../../data/packs/" + pack + "/" + file, import.meta.url)));
    for (const chapter of read("pack.json").chapters)
      for (const lesson of read(chapter.file).lessons)
        lessons.set((pack === "store-floor" ? "Store floor " : "") + lesson.id, lesson);
  }
  assert.equal(new Set(starterTerms.map(([name]) => name.toLowerCase())).size, starterTerms.length);
  for (const [name, meaning, id] of starterTerms) {
    const lesson = lessons.get(id);
    assert.ok(lesson?.cards.some(card => termsFor(lesson, card.say)
      .some(([term, text]) => term === name && text === meaning)), name + " " + id);
  }
});

test("Recognize beginner acronyms and avoid unrelated meanings of range", () => {
  const lesson = {id:"41-3",items:[]};
  const names = text => termsFor(lesson, text).map(([name]) => name);
  assert.deepEqual(names("Mean absolute error (MAE)"), ["MAE"]);
  assert.deepEqual(names("Standard operating procedures (SOPs)"), ["SOP"]);
  assert.deepEqual(names("a range of forecasts"), []);
});

import { digitalTracks } from "../../src/pack/tracks.js";
import { digitalSteps, commerceTerms } from "../../src/pack/digitalHelp.js";

test("digital help links to real notes and numeric questions",()=>{
  const lessons = new Map();
  for(const pack of digitalTracks) {
    const read=file=>JSON.parse(readFileSync(new URL("../../data/packs/"+pack+"/"+file,import.meta.url)));
    for(const chapter of read("pack.json").chapters)
      for(const lesson of read(chapter.file).lessons) lessons.set(lesson.id,lesson);
  }
  assert.equal(lessons.size,72);
  for(const lesson of lessons.values())
    assert.ok(lesson.cards.some(c=>termsFor(lesson,c.say).length),lesson.id);
  for(const [name,,id] of commerceTerms) {
    const lesson=lessons.get(id);
    assert.ok(lesson.cards.some(c=>termsFor(lesson,c.say).some(([term])=>term===name)),name);
  }
  for(const [key,lines] of Object.entries(digitalSteps)) {
    const [id,i]=key.split(":");
    const q=lessons.get(id).items[i];
    assert.equal(q.type,"choice");
    assert.ok(lines.length>=2 && /[0-9]/.test(q.options[q.answer]),key);
  }
});
