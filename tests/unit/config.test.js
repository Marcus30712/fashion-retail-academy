import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { loadConfig, saveKey, themeKey } from "../../src/config.js";

test("loadConfig({}): 기본값", () => {
  const c = loadConfig({});
  assert.equal(c.id, "interview-prep");
  assert.equal(c.name, "Fashion Retail Management Academy");
  assert.equal(c.shortName, "Fashion Retail Academy");
  assert.equal(c.tagline, "Professional education for fashion retail management.");
  assert.equal(c.lang, "en");
  assert.equal(c.keepExample, false);
  assert.deepEqual(Object.keys(c).sort(), ["color", "iconText", "id", "keepExample", "lang", "name", "shortName", "tagline"]);
});

test("loadConfig: 이상한 입력도 기본값", () => {
  for (const bad of [null, undefined, "x", 3, []]) assert.equal(loadConfig(bad).id, "interview-prep");
  assert.equal(loadConfig({ lang: "fr" }).lang, "en");
  assert.equal(loadConfig({ lang: "en" }).lang, "en");
  assert.equal(loadConfig({ color: "red" }).color, "#3b6ef5");
  assert.equal(loadConfig({ keepExample: "yes" }).keepExample, false);
  assert.equal(loadConfig({ keepExample: true }).keepExample, true);
});

test("id: /^[a-z0-9-]{2,40}$/ 아니면 learning-app", () => {
  assert.equal(loadConfig({ id: "Bad Id!" }).id, "interview-prep");
  assert.equal(loadConfig({ id: "a" }).id, "interview-prep");
  assert.equal(loadConfig({ id: "a".repeat(41) }).id, "interview-prep");
  assert.equal(loadConfig({ id: "prep-2" }).id, "prep-2");
});

test("saveKey·themeKey", () => {
  assert.equal(saveKey(loadConfig({ id: "prep" })), "prep.save");
  assert.equal(themeKey(loadConfig({ id: "prep" })), "prep.theme");
});

test("loadConfig: 칸을 그대로 옮긴다", () => {
  const c = loadConfig({ id: "my-app", name: " 내 앱 ", shortName: " 짧은 앱 ", tagline: "소개", color: "#E8590C", iconText: "FR", lang: "en", keepExample: true });
  assert.equal(c.id, "my-app");
  assert.equal(c.name, "내 앱");
  assert.equal(c.shortName, "짧은 앱");
  assert.equal(c.tagline, "소개");
  assert.equal(c.color, "#E8590C");
  assert.equal(c.iconText, "FR");
  assert.equal(c.lang, "en");
  assert.equal(c.keepExample, true);
});

// 사용자가 이름·색·아이콘을 바꿔도 통과해야 한다: 읽히는지와 id 모양만 본다
test("app.config.json은 읽히고 id 모양이 맞다", () => {
  const raw = JSON.parse(readFileSync(new URL("../../app.config.json", import.meta.url), "utf8"));
  assert.equal(typeof raw, "object");
  assert.match(raw.id, /^[a-z0-9-]{2,40}$/);
  assert.equal(loadConfig(raw).id, raw.id);
  assert.equal(raw.name, "Fashion Retail Management Academy");
  assert.equal(raw.shortName, "Fashion Retail Academy");
  assert.equal(raw.lang, "en");
  assert.equal(raw.iconText, "FR");
});
