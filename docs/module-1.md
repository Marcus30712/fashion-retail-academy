> Historical release 07. See [Level 1](level-1.md) for the current sequence.

# Module 1 release · M2-R and M2

The course selector separates the Academy curriculum from bonus practice. The v1.0 roadmap in `src/pack/roadmap.js` lists seven levels, 48 modules and 144 lesson titles. Module 1 is available. Keep planned titles outside the playable index until the corresponding content passes review.

| Lesson | Decision | Evidence of learning |
| --- | --- | --- |
| 1.1 What Is Retail? | Classify orders by intended use | Explain why a gift order is retail and a smaller resale order is wholesale |
| 1.2 What Is Fashion Retail? | Match an offer to a budget and a use case | Recommend footwear without guaranteeing comfort |
| 1.3 What Does a Retail Manager Do? | Assign checkout and inventory work | Explain the remaining sales gap and how to verify a hold |

Each lesson has three teaching cards, five checks with answer explanations and one spoken debrief with a model and self-review criteria. Cases and figures are fictional. The segment examples are illustrations. Manager duties reference the O*NET task profile listed in the course.

Progress is keyed by pack and lesson. The existing `store-floor` pack keeps its six lessons and graduation reward. The new `foundations` pack starts independently. XP and outfits are shared. To move to a new file or origin, export a save from the old app, select a course in the new app, and import the file in Settings before starting new work. Import replaces the current save.

Run `python3 tools/check_pack.py foundations` and `python3 tools/check_pack.py store-floor`, then `npm test` and `python3 -m pytest tests -q`. The Academy browser test checks the roadmap, lesson completion, reloads and separate progress. Build with `python3 build.py` for web hosting or `python3 build.py --standalone --out offline` for direct file use.
