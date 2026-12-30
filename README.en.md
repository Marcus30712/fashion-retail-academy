# Fashion Retail Management Academy

**Fashion Retail Academy** is a professional learning experience for fashion retail management. It helps learners build practical knowledge through short lessons, interactive questions, scenario practice, spaced review, and progress rewards.

- English is the default interface language; Korean remains available in Settings.
- Learn with lesson cards, quizzes, matching and ordering activities, and scenario practice.
- Track course progress, XP, levels, streaks, badges, quests, and review cards in this browser.
- Install the app on a supported device and use previously cached lessons offline.
- Hosted as a static site with GitHub Pages; no account or application server is required.

## Current content status

The repository still contains the original Korean fictional SaaS interview and customer-support example pack at `data/packs/example-co/`. It is retained during M1 as requested. It is **template sample content**, not the Fashion Retail Academy curriculum. Replace or remove it with approved English fashion retail management course content in the curriculum phase before presenting the app as a complete learner-ready Academy.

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
