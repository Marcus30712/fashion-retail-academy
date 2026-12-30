# Fashion Retail Academy course authoring guide

This repository is the **Fashion Retail Management Academy** learning app. Author learner-facing course content in English for professional fashion retail management education. The browser app has no AI service, account system, or application backend; course packs are authored as JSON and published as static files.

## Current sample pack

`data/packs/example-co/` is the original Korean fictional SaaS interview and customer-support sample. It is retained during M1 for compatibility and format reference only. It is **not** Fashion Retail Academy curriculum. Do not extend it as Academy content. Replace or remove it in the later curriculum phase after an English fashion retail syllabus and source set are approved.

## Content principles

- Write learner-facing pack names, lessons, explanations, questions, model responses, and summaries in English for the initial Academy release.
- Focus on professional fashion retail management. Curriculum scope and learning outcomes must be approved before authoring; do not infer policies or operational standards that are absent from reliable sources.
- Use sources the project has permission to publish. Paraphrase source material and avoid reproducing long passages.
- Give every explanation card and question a source reference that points to a declared source and a useful location.
- Make distractors plausible, keep answer positions varied, and make explanations teach the relevant reasoning.
- Build inclusive, practical scenarios. Do not invent brands, policies, numbers, laws, or performance claims and present them as facts.
- Pack JSON is public when deployed. Never add confidential material, credentials, learner records, or private source documents.
- Preserve established pack and lesson IDs when revising a course so existing progress can remain associated with it.

## Pack layout

```text
data/packs/<course-id>/
  pack.json
  ch1.json
  ch2.json
```

Use a lowercase ASCII course ID with digits or hyphens. The folder name and `pack.json` `id` must match. `pack.json` declares the course, sources, and chapters. Each chapter file contains an ordered `lessons` array.

### `pack.json`

Required top-level values include:

- `id`, `name`, `role`, `summary`, `lang`, `version`, `focus`, `sources`, and `chapters`.
- Set `lang` to `"en"` for the initial Academy content.
- Each source has a unique `id` and a non-empty `title`; optionally include a `kind` and public `url`.
- Chapter IDs are consecutive integers starting at 1. Each chapter declares a title and a JSON filename.
- Do not set `example: true` for Academy courses. That marker is reserved for the existing `example-co` sample.

### Chapter and lesson shape

A chapter file is an object with matching `id`, a non-empty `title`, and a `lessons` array. Each lesson needs a unique stable `id`, `title`, `goal`, a non-empty `summary`, at least one explanation card, and an `items` array. Each card has `say` and `src` fields. The checker recommends 6–10 items per lesson; this is a warning threshold, not a hard error.

Every item needs `type`, `concept`, `explain`, and `src`. Source references use `{ "id": "source-id", "loc": "section or page" }`; use an array when an item relies on multiple sources.

Supported item types:

| Type | Required fields |
|---|---|
| `choice` | `q`, `options` (at least two strings), `answer` (zero-based index) |
| `blank` | `q`, `text` with exactly one `___`, `chips`, `answer` |
| `order` | `q`, `lines` in the correct order (at least two) |
| `truefalse` | `q`, boolean `answer` |
| `match` | `q`, 2–5 pairs of strings |
| `best` | `customer`, `options`, `answer` |
| `speak` | `mode`, `q`, `model`, exactly three `keys` |

Speaking items currently support the stored modes `interview` and `customer`. These are existing content-format identifiers, not required learner-facing labels. For Academy content, use them only where their current response shape fits: interview mode has a string model; customer mode has a four-string model. The current UI can present these as general management or customer-experience scenario practice. Do not change the format or stored identifiers as part of content authoring.

The app currently expects at least two speaking items per chapter as a checker warning. It is acceptable to use other interaction types where they better serve a learning objective.

## Validation and release

Before publishing a new or changed pack, run:

```bash
python3 tools/check_pack.py <course-id>
npm test
python3 build.py
```

Fix all checker errors and review warnings. Keep the Python checker (`tools/check_pack.py`) and runtime validator (`src/pack/schema.js`) aligned if the supported content format changes. Run the full test suite as described in [docs/develop.md](docs/develop.md).

Do not commit or publish source documents. GitHub Pages publishes the built app and all included course content publicly.
