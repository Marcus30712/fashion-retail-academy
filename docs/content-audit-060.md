# Core curriculum review · 0.60.0

Baseline af7a863. Automated checks cover 144 core lessons. Targeted editing covers 23 lessons. Bonus content is excluded. Run `python tools/audit_lessons.py` for the lesson-level reading queue and `python -m pytest tests/curriculum_test.py` for duplicate, sequence, vocabulary and calculation checks.

## Difficulty and answer cues

The ranges count whitespace-separated words across all notes in one lesson. The two counts track questions whose keyed choice is strictly longer in characters than every distractor.

| Course | Lessons | Note words | Before | After | Edited lessons |
|---|---:|---:|---:|---:|---|
| foundations | 21 | 100–195 | 16 | 13 | 1-1, 1-2, 6-3 |
| affordable | 24 | 78–149 | 9 | 8 | 11-3, 13-2 |
| management | 24 | 62–138 | 11 | 5 | 22-3, 19-2, 23-2, 23-3, 18-2, 20-3, 16-2 |
| premium | 18 | 80–153 | 8 | 7 | 25-3, 24-2 |
| luxury | 18 | 76–156 | 7 | 5 | 33-1, 30-1 |
| strategy | 24 | 82–172 | 13 | 11 | 42-1, 42-2, 39-1, 43-1, 40-2, 37-1 |
| simulation | 15 | 79–176 | 6 | 5 | 46-2 |

Of 156 three-option questions, 70 originally had the longest option as the key, now 54. The count with a key at least 1.6 times the longest distractor fell from 20 to zero. This ratio is an editorial flag. It does not measure comprehension or prove that guessing has stopped.

The 463 notes and 864 activity explanations had no exact duplicates. Fourteen sequence explanations restated the ordered steps. They now explain dependencies, such as why a delivery cannot be promised before receiving checks. The ordered solution remains available after an incorrect response.

## Teaching decisions

- Foundations has the highest upper reading load. Introduce positioning before the salon question and contrast order size and delivery address with intended use. Check whether beginners can explain the resale distinction without jargon.
- In store operations, distinguish shifts from break coverage and recorded expenses from suspected errors. The diagnosis should precede an irreversible decision.
- In premium and luxury selling, distinguish evidence about construction, origin, service coverage and local stock from unsupported promises.
- In strategy, use plausible denominator errors and sampling gaps. In simulation, separate local availability from global scarcity.

Comparison with the baseline preserved lesson IDs, item order, prompt fields, answer indices and keyed answers. No learner data was used. Reading load is only a proxy for difficulty. Future observation should compare first-attempt performance and ask learners to explain their choices before changing level boundaries.
