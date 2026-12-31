# Fashion Retail Management Academy

**Fashion Retail Academy** is a professional learning experience for fashion retail management. It helps learners build practical knowledge through short lessons, interactive questions, scenario practice, spaced review, and progress rewards.

- English is the default interface language; Korean remains available in Settings.
- Learn with lesson cards, quizzes, matching and ordering activities, and scenario practice.
- Track course progress, XP, levels, streaks, badges, quests, and review cards in this browser.
- Install the app on a supported device and use previously cached lessons offline.
- Can be hosted as a static site on GitHub Pages. No account or application server is required.

See [learning tools and release checks](docs/release-016.md) for the dashboard, glossary, certificates and iPhone installation.

## Current content status

**Retail Foundations** covers all seven Level 1 modules with 21 English lessons and 126 activities. The expandable curriculum lists all 144 lessons across 48 modules and seven levels. See [release notes](docs/level-1.md).

**Affordable Fashion Retail** adds 24 Level 2 lessons with 144 activities at a fictional store. See [Level 2](docs/level-2.md).

**Store Management** adds 24 Level 3 lessons with 144 activities. See [Level 3](docs/level-3.md).

**Premium Fashion Retail** adds 18 Level 4 lessons with 108 activities. See [Level 4](docs/level-4.md).

**Luxury Fashion Retail** adds 18 Level 5 lessons with 108 activities. See [Level 5](docs/level-5.md).

**Retail Strategy & Leadership** adds 24 Level 6 lessons with 144 activities. See [Level 6](docs/level-6.md).

**Retail Management Simulation** adds 15 Level 7 lessons, 90 activities and the five-shift challenge. See [Level 7](docs/level-7.md).

**Your first shift** is a six-lesson bonus introduction to store operations. Across 39 activities including a shift challenge and a sale-day exchange, learners identify shopper needs, verify size availability and calculate conversion, units per transaction and average transaction value. The store scenarios and figures are fictional. The default build includes `foundations`, `affordable`, `management`, `premium`, `luxury`, `strategy`, `simulation` and `store-floor`. The Korean `example-co` pack is a format reference from the initial curriculum phase. It is not the Fashion Retail Academy curriculum.

## Local preview

The app can be previewed with Python 3:

```bash
python3 tools/dev.py
```

Open `http://127.0.0.1:8765/`. Stop the server with Ctrl+C.

## Content packs

Course content is stored as JSON under `data/packs/<course-id>/`. Each pack has a `pack.json` index and one chapter JSON file per chapter. Lessons include explanation cards, interactive questions, answers, and source references. The supported question types and exact fields are described in [CLAUDE.md](CLAUDE.md).

Keep course content in English for the initial Academy release. Use authorized source material, paraphrase rather than copying long passages, and include clear references for factual claims. Pack JSON is published with the site, so do not add confidential source documents or learner data.

Validate a pack before building:

```bash
python3 tools/check_pack.py <course-id>
```

## Tests and production build

Requirements and commands are listed in [docs/develop.md](docs/develop.md). The main commands are:

```bash
npm test
python3 -m pytest tests -q
python3 build.py
```

The production build writes a static site to `dist/`.

## GitHub Pages deployment

The workflow in `.github/workflows/pages.yml` builds and deploys `dist/` when changes reach `main`. Configure the repository’s Pages source to **GitHub Actions**. The repository and course content must be suitable for public access.

## Learner progress

Progress is stored locally in the browser under the stable app ID. The current ID is `interview-prep` to retain existing browser saves and theme preferences; it is an internal storage identifier, not the product name. Learners can export and import a save from Settings. Clearing browser data or switching browser/device can remove or make local progress unavailable unless it was exported.

Korean is an optional interface language. Course content is shown in the language in which each pack is authored; changing the interface language does not translate lessons.

## Project documents

- [Development guide](docs/develop.md)
- [Course authoring guide](CLAUDE.md)
- [Korean README](README.md)
- [MIT license](LICENSE)
