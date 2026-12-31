import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const SRC = join(ROOT, "src");

test("app config carries the approved product identity and stable storage ID", () => {
  const cfg = JSON.parse(readFileSync(join(ROOT, "app.config.json"), "utf8"));
  assert.equal(cfg.id, "interview-prep");
  assert.equal(cfg.name, "Fashion Retail Management Academy");
  assert.equal(cfg.shortName, "Fashion Retail Academy");
  assert.equal(cfg.tagline, "Professional education for fashion retail management.");
  assert.equal(cfg.lang, "en");
  assert.equal(cfg.iconText, "FR");
});

test("Node package metadata uses the Academy name without changing dependencies", () => {
  const pkg = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8"));
  const lock = JSON.parse(readFileSync(join(ROOT, "package-lock.json"), "utf8"));
  assert.equal(pkg.name, "fashion-retail-academy");
  assert.equal(lock.name, pkg.name);
  assert.equal(lock.packages[""].name, pkg.name);
  assert.deepEqual(Object.keys(pkg.devDependencies), ["esbuild"]);
});

test("PWA source manifest carries the approved English identity", () => {
  const manifest = JSON.parse(readFileSync(join(ROOT, "manifest.webmanifest"), "utf8"));
  assert.equal(manifest.name, "Fashion Retail Management Academy");
  assert.equal(manifest.short_name, "Fashion Retail Academy");
  assert.equal(manifest.lang, "en");
  assert.equal(manifest.description, "Professional education for fashion retail management.");
  assert.equal(manifest.theme_color, "#235345");
});

test("English learner-facing catalog uses Academy terminology and approved level names", () => {
  const en = JSON.parse(readFileSync(join(SRC, "i18n/en.json"), "utf8"));
  const allEnglish = Object.values(en.ui).join("\n") + "\n" + Object.values(en.data).join("\n");
  assert.match(allEnglish, /Choose a course/);
  assert.match(allEnglish, /Fashion Retail Leader/);
  assert.doesNotMatch(allEnglish, /\b(Applicant|Interview Prepper|Interview Master|Interviewer question|Company mastered|Second company|support agent)\b/i);
  assert.deepEqual(Object.keys(en.data).filter((k) => k.startsWith("level.title.")).sort(), [
    "level.title.1", "level.title.2", "level.title.3", "level.title.4", "level.title.5", "level.title.6",
  ]);
  assert.deepEqual(Array.from({ length: 6 }, (_, i) => en.data[`level.title.${i + 1}`]), [
    "Retail Learner", "Store Associate", "Team Leader", "Store Manager", "Retail Manager", "Fashion Retail Leader",
  ]);
});

test("English README documents the retained Korean example as non-Academy sample content", () => {
  const readme = readFileSync(join(ROOT, "README.en.md"), "utf8");
  assert.match(readme, /Fashion Retail Management Academy/);
  assert.match(readme, /not the Fashion Retail Academy curriculum/i);
  assert.match(readme, /curriculum phase/i);
});
