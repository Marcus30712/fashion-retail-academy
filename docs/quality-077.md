# Academy quality review · 0.77.0

Baseline edf3096. The release includes 12 published courses. The example pack is excluded. Findings below distinguish automatic checks from targeted editorial review.

## Scope and checks

| Track | Lessons | Questions and speaking tasks | Words per lesson across note cards |
| --- | ---: | ---: | ---: |
| Retail Foundations | 21 | 126 | 100–195 |
| Other six core courses | 123 | 738 | 62–176 |
| Digital Commerce | 72 | 432 | 40–96 |
| Store Floor bonus | 6 | 39 | 94–128 |
| Total | 222 | 1,335 | 40–195 |

The pack validator checks each published folder. Curriculum tests check source identifiers and locations, unique titles and explanations, exercise context and selected calculations. A separate scan found no exact repeat among 698 note cards after case folding and trimming. Repeated concepts and paraphrases still require editorial judgment. No claim is made that every external source, figure or interpretation was independently verified.

## Learning sequence

Begin with the scarf example in 1-1, then product classification in 1-2 and the supply chain in 1-3. In EC01, distinguish the seller from the ordering and delivery channels before studying attribution in EC15 and cross-channel operations in EC19. The longer Foundations notes introduce terminology. Word counts measure reading load, not mastery. A useful next learner test is to ask a newcomer to distinguish revenue from gross profit and to identify the seller of a marketplace order without hints.

- 1-1 now identifies revenue as earned sales and names the $12 gross profit before other expenses.
- EC05.2 and EC24.3 previously used answer positions in feedback. The revised text identifies the five-digit field rule and the two pilot thresholds. A regression test checks positional phrases in choice feedback.
- In Digital Commerce, ten correct choices exceeded 30 characters and twice the length of the longest distractor. Revised distractors removed those ten flags. Correct keys and lesson IDs were preserved. This heuristic cannot establish actual learner difficulty.

## Data protection and mobile access

- Invalid online season histories could pass import and then disappear during replay. Imports now check the active plan, reports, product consistency and personal best before replacement. Backups from before the simulator remain supported. The import dialog compares completed weeks and report counts and warns that importing replaces the local season.
- A successful HTTP response containing the wrong document could pass the offline readiness check. Both cached launch URLs now require the current build marker. The repair test substitutes the manifest at the launch URL, repairs it and reloads offline.
- Upgrade check on localhost with production builds: save week one on 0.76.0, switch the server to 0.77.0, accept the update in Settings, disconnect, reload and resume week two from Advanced at 320 × 640. Browser emulation does not establish behavior on physical iOS devices.

## Repeatable checks

Run `npm test`, `pytest -q tests`, `python tools/check_pack.py data/packs/<slug>` for each published course, and `python build.py --out ../M770`. The screenshot test rewrites fixture images. Keep unrelated generated fixture images out of the release.
