# Curriculum audit · 0.41.0

Content baseline 2b18e89. [Lesson-level evidence](lesson-review-041.md) covers all 144 core lessons in 48 modules. The six bonus lessons are included in integrity tests but excluded from the counts below.

## Decisions in priority order

1. **Explain the counting unit before introducing ratios.** In 5-3 the longest note (97 words) combines KPI vocabulary, the reporting period, two zero cases and a receipt example. Start with the shopper and two shirts. Ask learners to identify visits, transactions and units before showing the zero-denominator rule. Keep the difference between a buying visit and a receipt visible when revisiting conversion in 21-1 and 21-2. Check transfer with a shopper who pays twice on one visit.
2. **Make assumptions visible in calculations.** In 29-2 the longest note (95 words) introduces contribution, frequency, acquisition cost and CLV. Show the two-year timeline beside the example. The simplified calculation is ($120 − $75) × 3 orders per year × 2 years − $30 = $240. Label the single acquisition charge and the absence of discounting. Ask what changes if the customer leaves after one year. In 39-3 distinguish stock on hand from position before comparing 28 with 26. In 48-2 ask learners to identify the binding constraint before replaying the shift.
3. **Review evidence by claim.** 111 lessons cite only case material and 33 include a web source. Fictional schedules and policies can stand as case facts. Prioritize external definitions for 5-3, 29-2 and 39-3 where learners may generalize a local rule. Check each source against its specific claim and date before adding a citation. A source tag alone cannot establish accuracy.
4. **Target feedback where reasoning is missing.** Eight non-blank explanations have fewer than seven words. In 18-2 the overlap is clear, but a learner may confuse it with break coverage. Add “They overlap from 1 to 2. The lead covers 12:30 to 1, before Min arrives.” In 21-1 explain that mixing Saturday and Sunday changes the population. Retain concise answers when they already supply the reason, such as the four-person trigger in 16-3. The threshold is a review cue.
5. **Check transfer beyond the template.** The first three lessons use two formats, then 141 use six each. Each core lesson has a speaking prompt. Sample a novel scenario at the end of each level before changing difficulty. For 44-3, ask why selling more units can yield less profit without reusing the original prices.

## Verification and limits

Run `python tools/audit_lessons.py` to reproduce the table. Run `python -m pytest -q tests/curriculum_test.py` for coverage, 40 keyed calculation checks, feedback and exercise uniqueness. Run `python tools/check_pack.py data/packs/<slug>` for each published pack. Ten lessons have a note of at least 75 words. Inspect them at phone width before splitting paragraphs. A shorter note is not inherently clearer.

This is a complete structural scan plus targeted editorial reading. It does not independently validate every answer, external URL or claim, evaluate spoken performance, or measure outcomes with beginners. No lesson content, answer keys or unlock rules were changed.
