# Development guide

Use this guide to work on the app engine, run checks, and build a deployment artifact. For course content rules, see [CLAUDE.md](../CLAUDE.md).

## Requirements

| Tool | Use |
|---|---|
| Python 3.10+ | Preview server, content checker, build, Python tests |
| Node.js 18+ | JavaScript unit tests and esbuild |
| npm dependencies from the lockfile | `npm ci` provides esbuild |
| Python packages in `requirements-dev.txt` | pytest, Playwright, Pillow |
| Playwright Chromium | Browser tests |
| A system sans-serif font | App icon generation |

Install the development dependencies when needed:

```bash
npm ci
python3 -m pip install -r requirements-dev.txt
python3 -m playwright install chromium
```

## Commands

```bash
python3 tools/dev.py                         # Preview at http://127.0.0.1:8765/
python3 tools/dev.py --port 9000             # Use another port
python3 tools/dev.py --packs-dir <directory>  # Use another course-pack directory
python3 tools/dev.py --config <file>          # Use another config file

python3 tools/check_pack.py <course-id>       # Validate one course pack
npm test                                       # JavaScript unit tests
python3 -m pytest tests -q                    # Python, build, and browser tests

python3 build.py                              # Build the static site into dist/
python3 build.py --out <directory> --packs-dir <directory> --config <file>
```

## App structure

- `app.config.json`: product name, short name, tagline, color, icon mark, language, and sample-pack setting.
- `src/`: browser application in ES modules.
- `src/core/`: date, streak, level, shuffle, localization, and sound rules.
- `src/pack/`: course index, item schema, curriculum progression, and new-content state.
- `src/lesson/`: lesson flow, judging, session, and review scheduling.
- `src/reward/`: XP completion, daily quests, and badges.
- `src/save/`: browser save data, persistence, migration, and import validation.
- `src/ui/`: screens and interactions.
- `src/i18n/en.json`: English interface text. English is the default; Korean remains optional.
- `data/packs/`: published JSON course content.
- `tools/dev.py`: local preview server.
- `tools/check_pack.py`: course pack checker.
- `tools/icon.py`: PWA icon generation.
- `build.py`: production build.
- `sw.js`: service worker template; build fills its app and content values.
- `.github/workflows/pages.yml`: GitHub Pages build and deployment.
- `tests/`: Node unit tests and pytest build/content/browser tests.

## Build output

The production build writes `dist/` with a self-contained `index.html`, hashed chapter files, `manifest.webmanifest`, generated icons, and a configured service worker. The app shell, course index, manifest, icons, and chapter files are prepared for offline use. The build validates included packs before writing output.

The app ID is deliberately still `interview-prep` because it identifies browser save and theme storage and participates in the service-worker cache namespace. Do not change it without a migration plan.

## Current sample content

`data/packs/example-co/` remains the original Korean fictional SaaS interview/customer-support sample during M1. It is not Academy curriculum. Replace or remove it with approved English fashion retail management content in the later curriculum phase. Its test copies under `tests/fixtures/` are isolated fixtures and should remain available for template-format coverage unless tests are intentionally redesigned.

## GitHub Pages

The workflow runs on pushes to `main` and manual dispatch. Configure repository Settings → Pages → Source as **GitHub Actions**. The deployment is static; pack contents are public.

## Save and language behavior

- A single `localStorage` record uses `<app id>.save`; the app ID must remain stable.
- Theme preference uses `<app id>.theme`.
- Pack progress is stored under each pack ID. Removing a pack does not automatically delete its old save data.
- New learners persist English as their initial language, independent of device locale.
- Existing explicit language choices remain in their saved record. Existing `langChosen: false` saves retain their device-language behavior.
- Interface language does not translate course content; content is authored in each pack's declared language.
- Learners can export/import saves, but there is no account-based sync.

## Translation and tests

Visible UI strings use the Korean source keys and are translated in `src/i18n/en.json`. Add an English entry for every visible `t`/`tp` key. Reward names and descriptions are translated by their stable IDs in the `data` section. Existing tests check translation coverage and that English catalog values contain no Hangul.

If a pack schema changes, update `src/pack/schema.js` and `tools/check_pack.py` together. Pack fixtures are separate from live content; `tests/check_pack_test.py` additionally validates live packs.
