# Course audit · 0.27.2

Baseline 5b47312. The release combines curriculum checks, reference links and arithmetic corrections. Scope covers seven core packs and five advanced activity groups. The bonus store-floor pack is outside the 144 lessons.

## Findings and changes

- An $8 sale with $2.47 cost produces 69.125% gross margin. Floating-point subtraction could display 69.12%. The calculator now scales inputs to integers, divides once and rounds ties away from zero to two decimal places. Tests cover discounts, negative margins and transaction averages.
- Count visits with a purchase once per visit. The traffic case now states that each Saturday had 200 visits and at most one purchase per visit. A drop from 50 to 40 purchases at $40 per transaction explains a $400 decline. Conversion falls by five percentage points.
- Keep batch sell-through separate from opening-stock sell-through. The calculator explains when opening units can substitute for batch receipts. Lesson 9-3 assumes no receipts or returns.
- No incorrect stored answer was demonstrated in the independently calculated set. Preserve lesson IDs, question order and answer keys.
- Of 141 true/false items, 93 are false. Review wording with learners before adjusting the distribution.

## Evidence and limits

Run the pack checker on each core folder, pytest on tests/curriculum_test.py and npm test. The tests compare the roadmap with 144 lesson IDs and titles, check the 720 graded items against the scoring engine, verify 144 speaking prompts have model answers and keys, and check matching and ordering against lesson notes. Forty core case answers and all 15 math results have arithmetic checks. The tests also exercise 40 decision paths, 128 weekly paths and 243 Harbor Hall paths. Case and insight checks cover answer structure and selected numeric claims. A grading test alone cannot establish a question's meaning or exclude alternative reasonable answers.

The 33 revised lessons retain the fictional source alongside a concept reference. The four linked math solutions refer to gross profit, margin, break-even and turnover. Source IDs use the numeric part of the publisher's module ID. See the original OpenStax repositories for [marketing](https://github.com/openstax/osbooks-principles-marketing), [business](https://github.com/openstax/osbooks-introduction-business) and [accounting](https://github.com/openstax/osbooks-principles-accounting-bundle). The sources explain concepts. Prices, targets, thresholds and policies belong to fictional scenarios. External readings need internet access.

The O*NET pages were inaccessible through the cloud proxy. No new O*NET citations were added. Legal requirements by location, independent expert review of each judgment call and novice testing on a physical iPhone remain unverified.
