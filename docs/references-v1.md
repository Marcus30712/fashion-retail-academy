# Reference library for the six release stages

Baseline 2988699 · 30 tasks · 26 public repositories · 56 pinned files. Links point to the exact revisions checked. No external code, textbook text, datasets or dependencies are bundled.

Start with the first reference for each task. The checks below are proposals for the Academy. Learning outcomes require separate validation.

## Start here

The current [mistake notebook](../src/lesson/mistakes.js) replaces the previous record on a new lesson miss. It stores a stage and due date but no cumulative miss count. Preserve existing stages and dates. Record review outcomes from rollout onward and avoid inferring old attempts. Separate optional notebook practice from the regular review queue.

## 1. Smart review · 0.79

### 01 · Repeat mistakes

[Quiz progress](https://github.com/learningequality/kolibri/blob/3151f38369dff8dff5d95e1d8a36ee8d465de45f/integration_testing/020-features/coach/quizzes/coach-track-quiz-progress.feature) · [Lesson progress](https://github.com/learningequality/kolibri/blob/3151f38369dff8dff5d95e1d8a36ee8d465de45f/integration_testing/020-features/coach/lessons/coach-track-lesson-progress.feature)

Group by course, lesson, item and prompt revision. Count a missed review separately from an immediate retry. Preserve unknown historical counts as unknown.

### 02 · Weak concepts

[Lesson progress](https://github.com/learningequality/kolibri/blob/3151f38369dff8dff5d95e1d8a36ee8d465de45f/integration_testing/020-features/coach/lessons/coach-track-lesson-progress.feature) · [Quiz progress](https://github.com/learningequality/kolibri/blob/3151f38369dff8dff5d95e1d8a36ee8d465de45f/integration_testing/020-features/coach/quizzes/coach-track-quiz-progress.feature)

Group by concept within each course and show the count behind each suggestion. Test two courses with identical lesson numbers.

### 03 · Spaced practice

[Scheduler preset](https://github.com/open-spaced-repetition/ts-fsrs/blob/7d9e965303fd348a4e4555fdcd7a536186797665/docs/src/en-US/guide/scheduler/default-scheduler.mdx) · [FSRS-6](https://github.com/open-spaced-repetition/ts-fsrs/blob/7d9e965303fd348a4e4555fdcd7a536186797665/packages/fsrs/src/models/fsrs-6/algorithm.ts) · [Algorithm tests](https://github.com/open-spaced-repetition/ts-fsrs/blob/7d9e965303fd348a4e4555fdcd7a536186797665/packages/fsrs/src/models/fsrs-6/algorithm.spec.ts) · [FSRS4Anki](https://github.com/open-spaced-repetition/fsrs4anki/blob/ff7c85cee735472d1c9cec0b9252d184087f74d8/README.md) · [SRS evaluation](https://github.com/open-spaced-repetition/srs-benchmark/blob/d26d9790e28f0f68260fb6e1655355d67fc638f7/README.md)

Benchmark the current 1/3/7-day schedule first. Compare recall on the first due attempt, daily load and late reviews. Keep the current schedule until evidence justifies migration.

### 04 · Before and after

[Quiz progress](https://github.com/learningequality/kolibri/blob/3151f38369dff8dff5d95e1d8a36ee8d465de45f/integration_testing/020-features/coach/quizzes/coach-track-quiz-progress.feature) · [SRS evaluation](https://github.com/open-spaced-repetition/srs-benchmark/blob/d26d9790e28f0f68260fb6e1655355d67fc638f7/README.md)

Compare paired first attempts with first scheduled reviews. Show sample size and dates. With no eligible pairs show insufficient evidence.

### 05 · Lina’s recommendation

[Lesson progress](https://github.com/learningequality/kolibri/blob/3151f38369dff8dff5d95e1d8a36ee8d465de45f/integration_testing/020-features/coach/lessons/coach-track-lesson-progress.feature) · [Scheduler preset](https://github.com/open-spaced-repetition/ts-fsrs/blob/7d9e965303fd348a4e4555fdcd7a536186797665/docs/src/en-US/guide/scheduler/default-scheduler.mdx)

Select one overdue concept, explain the reason and offer a skip. Avoid a second credit for same-day retries.

## 2. Curriculum · 0.80

### 06 · Editorial review

[Marketing contents](https://github.com/openstax/osbooks-principles-marketing/blob/d1a10f7b8fbadf4c91de66ed48c93c36210dffe0/collections/principles-marketing.collection.xml) · [Retail channel](https://github.com/openstax/osbooks-principles-marketing/blob/d1a10f7b8fbadf4c91de66ed48c93c36210dffe0/modules/m00117/index.cnxml) · [Retailer types](https://github.com/openstax/osbooks-principles-marketing/blob/d1a10f7b8fbadf4c91de66ed48c93c36210dffe0/modules/m00118/index.cnxml) · [Retail trends](https://github.com/openstax/osbooks-principles-marketing/blob/d1a10f7b8fbadf4c91de66ed48c93c36210dffe0/modules/m00120/index.cnxml)

Check all 222 lesson IDs against goals and references. Distinguish retailer, reseller and marketplace. Separate illustrative trends from dated empirical claims.

### 07 · Glossary consistency

[Retail channel](https://github.com/openstax/osbooks-principles-marketing/blob/d1a10f7b8fbadf4c91de66ed48c93c36210dffe0/modules/m00117/index.cnxml) · [Retailer types](https://github.com/openstax/osbooks-principles-marketing/blob/d1a10f7b8fbadf4c91de66ed48c93c36210dffe0/modules/m00118/index.cnxml) · [Contribution](https://github.com/openstax/osbooks-principles-accounting-bundle/blob/2165bf6454c0279c1284e19ac7febc101f7956ad/modules/m68115/index.cnxml)

Maintain one preferred definition per context, aliases and source locators. Test gross margin versus markup and revenue versus cash.

### 08 · Worked calculations

[Accounting contents](https://github.com/openstax/osbooks-principles-accounting-bundle/blob/2165bf6454c0279c1284e19ac7febc101f7956ad/collections/principles-managerial-accounting.collection.xml) · [Contribution](https://github.com/openstax/osbooks-principles-accounting-bundle/blob/2165bf6454c0279c1284e19ac7febc101f7956ad/modules/m68115/index.cnxml) · [Break-even](https://github.com/openstax/osbooks-principles-accounting-bundle/blob/2165bf6454c0279c1284e19ac7febc101f7956ad/modules/m68116/index.cnxml)

Show units, denominator and intermediate steps. Reconcile unit contribution, total contribution and whole-unit break-even. Handle zero or negative unit contribution explicitly.

### 09 · Retail cases

[Retail strategy](https://github.com/openstax/osbooks-principles-marketing/blob/d1a10f7b8fbadf4c91de66ed48c93c36210dffe0/modules/m00119/index.cnxml) · [Retail trends](https://github.com/openstax/osbooks-principles-marketing/blob/d1a10f7b8fbadf4c91de66ed48c93c36210dffe0/modules/m00120/index.cnxml) · [Stock availability](https://github.com/saleor/saleor/blob/30e96205b5ec2045a8f298aea62f831a296eecfe/saleor/warehouse/availability.py) · [Variant selector](https://github.com/Shopify/dawn/blob/ff017e5e8e628baecea4dd43fc94b6c1116fee3e/snippets/product-variant-picker.liquid)

Write original apparel cases about channel choice and inventory commitments. Verify any named company or market figure separately before publication.

### 10 · Course assessment

[Rubric scoring](https://github.com/moodle/moodle/blob/a8cfae9d7aa3eab9c4771e5f667eef0f60c92b2c/public/grade/grading/form/rubric/lib.php) · [Grade criteria](https://github.com/moodle/moodle/blob/a8cfae9d7aa3eab9c4771e5f667eef0f60c92b2c/public/completion/criteria/completion_criteria_grade.php)

Score reasoning, arithmetic and customer impact separately. Publish a rubric and use an unseen scenario to check transfer.

## 3. Retail simulations · 0.85

### 11 · Omnichannel simulation

[Stock availability](https://github.com/saleor/saleor/blob/30e96205b5ec2045a8f298aea62f831a296eecfe/saleor/warehouse/availability.py) · [Multi-period simulation](https://github.com/LarrySnyder/stockpyl/blob/0bae176c9671ad73bbe1f2fbe34f503fdf48349d/src/stockpyl/sim.py)

Simulate two channels claiming the last unit. Reconcile reserved, fulfilled and released quantities without double-counting a sale.

### 12 · Seasonal buying

[Single-season buy](https://github.com/LarrySnyder/stockpyl/blob/0bae176c9671ad73bbe1f2fbe34f503fdf48349d/src/stockpyl/newsvendor.py) · [Order quantity](https://github.com/LarrySnyder/stockpyl/blob/0bae176c9671ad73bbe1f2fbe34f503fdf48349d/src/stockpyl/eoq.py)

Compare a one-season buy with replenishable basics. Vary leftover value and lost margin. Explain why steady replenishment assumptions may fail for fashion.

### 13 · Stock exceptions

[Reorder rules](https://github.com/frappe/erpnext/blob/eb62408f598c0356060d608682bdf5e0b76e5de3/erpnext/stock/reorder_item.py) · [Stock availability](https://github.com/saleor/saleor/blob/30e96205b5ec2045a8f298aea62f831a296eecfe/saleor/warehouse/availability.py)

Trigger replenishment from projected stock. Test incoming stock, holds, damaged items and a repeated cancellation.

### 14 · Financial reporting

[P&L statement](https://github.com/frappe/erpnext/blob/eb62408f598c0356060d608682bdf5e0b76e5de3/erpnext/accounts/report/profit_and_loss_statement/profit_and_loss_statement.py) · [Contribution](https://github.com/openstax/osbooks-principles-accounting-bundle/blob/2165bf6454c0279c1284e19ac7febc101f7956ad/modules/m68115/index.cnxml) · [Break-even](https://github.com/openstax/osbooks-principles-accounting-bundle/blob/2165bf6454c0279c1284e19ac7febc101f7956ad/modules/m68116/index.cnxml)

Reconcile sales after refunds with product cost, variable charges and fixed expenses. Keep unsold stock separate from cost of sales.

### 15 · Capstone

[Multi-period simulation](https://github.com/LarrySnyder/stockpyl/blob/0bae176c9671ad73bbe1f2fbe34f503fdf48349d/src/stockpyl/sim.py) · [Retail strategy](https://github.com/openstax/osbooks-principles-marketing/blob/d1a10f7b8fbadf4c91de66ed48c93c36210dffe0/modules/m00119/index.cnxml) · [Rubric scoring](https://github.com/moodle/moodle/blob/a8cfae9d7aa3eab9c4771e5f667eef0f60c92b2c/public/grade/grading/form/rubric/lib.php)

Use a repeatable demand scenario. Grade a written trade-off between availability, margin and service against the same baseline.

## 4. Achievements · 0.90

### 16 · XP uses

[Points display](https://github.com/learningequality/kolibri/blob/3151f38369dff8dff5d95e1d8a36ee8d465de45f/packages/kolibri/components/pages/AppBarPage/internal/TotalPoints.vue) · [Points tests](https://github.com/learningequality/kolibri/blob/3151f38369dff8dff5d95e1d8a36ee8d465de45f/packages/kolibri/components/pages/AppBarPage/internal/__tests__/TotalPoints.spec.js)

Separate lifetime earnings from spendable balance. Test duplicate unlocks, insufficient balance and restore. Keep required lessons free and wardrobe hidden.

### 17 · Badge thresholds

[Activity criteria](https://github.com/moodle/moodle/blob/a8cfae9d7aa3eab9c4771e5f667eef0f60c92b2c/public/badges/criteria/award_criteria_activity.php) · [Badge logic](https://github.com/moodle/moodle/blob/a8cfae9d7aa3eab9c4771e5f667eef0f60c92b2c/public/lib/badgeslib.php)

Make each rule visible and test boundary values. Recompute eligibility from prior records without granting XP twice.

### 18 · Weekly report

[Lesson progress](https://github.com/learningequality/kolibri/blob/3151f38369dff8dff5d95e1d8a36ee8d465de45f/integration_testing/020-features/coach/lessons/coach-track-lesson-progress.feature) · [Quiz progress](https://github.com/learningequality/kolibri/blob/3151f38369dff8dff5d95e1d8a36ee8d465de45f/integration_testing/020-features/coach/quizzes/coach-track-quiz-progress.feature)

Summarize completed activities and upcoming practice by local week. Test a week boundary, no activity and offline return.

### 19 · Skill profile

[Accessible charts](https://github.com/chartjs/Chart.js/blob/01510e549428665e46b2fdd5b8a0592b44ce19de/docs/general/accessibility.md) · [ARIA support](https://github.com/apache/echarts/blob/698472b00863092297a406cb459b01f2776ce35e/src/component/aria.ts)

Show earned versus attempted counts with text equivalents. Distinguish an unassessed skill from a zero score. Prefer existing HTML bars.

### 20 · Certificates

[Open Badges](https://github.com/1EdTech/openbadges-specification/blob/1af7bfc1687e7ef63a3fac4fcc9bb9b6eb225ca1/README.md) · [Badge practices](https://github.com/1EdTech/openbadges-specification/blob/1af7bfc1687e7ef63a3fac4fcc9bb9b6eb225ca1/ob_v3p0/bestpractices.md) · [Grade criteria](https://github.com/moodle/moodle/blob/a8cfae9d7aa3eab9c4771e5f667eef0f60c92b2c/public/completion/criteria/completion_criteria_grade.php)

Show course name, criteria, issue date and version. Keep completion statements distinct from accredited or externally verified credentials.

## 5. Mobile experience · 0.95

### 21 · Compact home

[Disclosure](https://github.com/w3c/aria-practices/blob/cd214bd34a458293874367971d546c7c08c0e5d7/content/patterns/disclosure/disclosure-pattern.html) · [Reflow](https://github.com/w3c/wcag/blob/d319a6c62f7fd585e4bbbf549f07a15bdeadcd71/understanding/21/reflow.html)

Keep one primary action visible. Collapse details and preserve focus and scroll when users return.

### 22 · Consistent components

[Disclosure](https://github.com/w3c/aria-practices/blob/cd214bd34a458293874367971d546c7c08c0e5d7/content/patterns/disclosure/disclosure-pattern.html) · [Accessibility strategy](https://github.com/alphagov/govuk-design-system/blob/8887eebf00765a5f545cbcd4c1166c439f7b553c/src/accessibility/accessibility-strategy/index.md)

Audit headings, labels, focus order and expanded states on Learn, Advanced, Badges and Settings.

### 23 · Page gestures

[Drag alternatives](https://github.com/w3c/wcag/blob/d319a6c62f7fd585e4bbbf549f07a15bdeadcd71/understanding/22/dragging-movements.html) · [Pointer gestures](https://github.com/w3c/wcag/blob/d319a6c62f7fd585e4bbbf549f07a15bdeadcd71/understanding/21/pointer-gestures.html) · [Animation](https://github.com/w3c/wcag/blob/d319a6c62f7fd585e4bbbf549f07a15bdeadcd71/understanding/21/animation-from-interactions.html) · [Reduced motion](https://github.com/motiondivision/motion/blob/50300ac431f071ce3cc063a16f4712bcbac0e99f/packages/framer-motion/src/utils/reduced-motion/use-reduced-motion.ts)

Provide tap alternatives in both directions. Test cancellation, vertical scroll, edge conflicts and reduced motion without adding a motion library.

### 24 · Lina’s poses

[Decorative images](https://github.com/w3c/wai-tutorials/blob/ef7a612c0014bd1514bcd7e1d8d5f02fa5ed43d7/content/images/decorative.md) · [Informative images](https://github.com/w3c/wai-tutorials/blob/ef7a612c0014bd1514bcd7e1d8d5f02fa5ed43d7/content/images/informative.md) · [Animation](https://github.com/w3c/wcag/blob/d319a6c62f7fd585e4bbbf549f07a15bdeadcd71/understanding/21/animation-from-interactions.html)

Use original Lina only. Hide decorative poses from screen readers. Express instructional cues in text and respect reduced motion.

### 25 · Small-screen access

[Target size](https://github.com/w3c/wcag/blob/d319a6c62f7fd585e4bbbf549f07a15bdeadcd71/understanding/22/target-size-minimum.html) · [Reflow](https://github.com/w3c/wcag/blob/d319a6c62f7fd585e4bbbf549f07a15bdeadcd71/understanding/21/reflow.html) · [Accessibility testing](https://github.com/microsoft/playwright/blob/c2957ff364cff93d01c107fa2834c6c6753ec235/docs/src/accessibility-testing-js.md) · [axe API](https://github.com/dequelabs/axe-core/blob/a2d21d2becd4d3c6fe391b5b54f48b71119e744d/doc/API.md)

Check 320 CSS px reflow, zoom, keyboard navigation and target spacing. Pair automated scans with physical iPhone and VoiceOver checks.

## 6. Release readiness · 1.0

### 26 · Regression suite

[Device emulation](https://github.com/microsoft/playwright/blob/c2957ff364cff93d01c107fa2834c6c6753ec235/docs/src/emulation.md) · [Accessibility testing](https://github.com/microsoft/playwright/blob/c2957ff364cff93d01c107fa2834c6c6753ec235/docs/src/accessibility-testing-js.md) · [Retry reporting](https://github.com/microsoft/playwright/blob/c2957ff364cff93d01c107fa2834c6c6753ec235/docs/src/test-retries-js.md)

Cover fresh install, returning learner and old saves. Record flaky retries separately from first-pass success.

### 27 · Recovery

[JSON Schema](https://github.com/ajv-validator/ajv/blob/36dd6e8fe63b7bd18ef7d1e72df86fa1015d93e2/docs/json-schema.md) · [Storage limits](https://github.com/mdn/content/blob/7dedd04d31588c45a0b4bf296122ee7cea947592/files/en-us/web/api/storage_api/storage_quotas_and_eviction_criteria/index.md)

Validate backup structure and semantic bounds before writing. Test failed writes, corrupt seasons, incompatible versions and canceled imports.

### 28 · Offline and upgrades

[Service workers](https://github.com/mdn/content/blob/7dedd04d31588c45a0b4bf296122ee7cea947592/files/en-us/web/api/service_worker_api/using_service_workers/index.md) · [Precache controller](https://github.com/GoogleChrome/workbox/blob/4ea3138a120fd2c87389b54130e25f47e0fd7089/packages/workbox-precaching/src/PrecacheController.ts) · [Storage limits](https://github.com/mdn/content/blob/7dedd04d31588c45a0b4bf296122ee7cea947592/files/en-us/web/api/storage_api/storage_quotas_and_eviction_criteria/index.md)

Test mismatched shell, missing chapters, prior open tabs and storage eviction. Reopen offline after update with saved progress intact.

### 29 · Privacy and rights

[Privacy principles](https://github.com/w3ctag/privacy-principles/blob/bdc628a27499f744c7442517701302ebd6c4309d/index.html) · [CC legal tools](https://github.com/creativecommons/cc-legal-tools-data/blob/07c5be40c481b193df1211c98dc417a640a4a2e8/README.md) · [Marketing license](https://github.com/openstax/osbooks-principles-marketing/blob/d1a10f7b8fbadf4c91de66ed48c93c36210dffe0/LICENSE) · [Accounting license](https://github.com/openstax/osbooks-principles-accounting-bundle/blob/2165bf6454c0279c1284e19ac7febc101f7956ad/LICENSE) · [Dawn restrictions](https://github.com/Shopify/dawn/blob/ff017e5e8e628baecea4dd43fc94b6c1116fee3e/LICENSE.md)

Inventory device data, hosting requests and exported files. Check every source and asset for license, exceptions and attribution. Obtain jurisdiction-specific review before release.

### 30 · Beta and release

[Rolling research](https://github.com/alphagov/govuk-design-system/blob/8887eebf00765a5f545cbcd4c1166c439f7b553c/src/community/continuous-research/index.md) · [Accessibility strategy](https://github.com/alphagov/govuk-design-system/blob/8887eebf00765a5f545cbcd4c1166c439f7b553c/src/accessibility/accessibility-strategy/index.md) · [Device emulation](https://github.com/microsoft/playwright/blob/c2957ff364cff93d01c107fa2834c6c6753ec235/docs/src/emulation.md)

Ask consenting beginners to start a lesson, find a definition, recover a mistake and restore a test backup. Record blockers without personal data. Re-test on iPhone before release.

## Rights and source status

Repository license labels come from GitHub metadata or linked licenses. Verify individual files, attribution and third-party exceptions before copying. Default use is reading and independent implementation. MIT, BSD and Apache licenses have notice requirements. Review MPL and GPL obligations before adoption.

| Repository | License or restriction |
|---|---|
| [1EdTech/openbadges-specification](https://github.com/1EdTech/openbadges-specification) | Terms need separate review |
| [ajv-validator/ajv](https://github.com/ajv-validator/ajv) | MIT |
| [alphagov/govuk-design-system](https://github.com/alphagov/govuk-design-system) | MIT |
| [apache/echarts](https://github.com/apache/echarts) | Apache-2.0 |
| [chartjs/Chart.js](https://github.com/chartjs/Chart.js) | MIT |
| [creativecommons/cc-legal-tools-data](https://github.com/creativecommons/cc-legal-tools-data) | CC0-1.0 |
| [dequelabs/axe-core](https://github.com/dequelabs/axe-core) | MPL-2.0 |
| [frappe/erpnext](https://github.com/frappe/erpnext) | GPL-3.0 |
| [GoogleChrome/workbox](https://github.com/GoogleChrome/workbox) | MIT |
| [LarrySnyder/stockpyl](https://github.com/LarrySnyder/stockpyl) | MIT |
| [learningequality/kolibri](https://github.com/learningequality/kolibri) | MIT |
| [mdn/content](https://github.com/mdn/content) | Terms need separate review |
| [microsoft/playwright](https://github.com/microsoft/playwright) | Apache-2.0 |
| [moodle/moodle](https://github.com/moodle/moodle) | GPL-3.0 |
| [motiondivision/motion](https://github.com/motiondivision/motion) | MIT |
| [open-spaced-repetition/fsrs4anki](https://github.com/open-spaced-repetition/fsrs4anki) | MIT |
| [open-spaced-repetition/srs-benchmark](https://github.com/open-spaced-repetition/srs-benchmark) | Terms need separate review |
| [open-spaced-repetition/ts-fsrs](https://github.com/open-spaced-repetition/ts-fsrs) | MIT |
| [openstax/osbooks-principles-accounting-bundle](https://github.com/openstax/osbooks-principles-accounting-bundle) | CC BY-NC-SA 4.0. Study concepts only. Check exceptions. |
| [openstax/osbooks-principles-marketing](https://github.com/openstax/osbooks-principles-marketing) | CC BY-NC-SA 4.0. Study concepts only. Check exceptions. |
| [saleor/saleor](https://github.com/saleor/saleor) | BSD-3-Clause |
| [Shopify/dawn](https://github.com/Shopify/dawn) | Shopify theme use restricted. Exclude from implementation. |
| [w3c/aria-practices](https://github.com/w3c/aria-practices) | Terms need separate review |
| [w3c/wai-tutorials](https://github.com/w3c/wai-tutorials) | Terms need separate review Archived. Historical reference only. |
| [w3c/wcag](https://github.com/w3c/wcag) | Terms need separate review |
| [w3ctag/privacy-principles](https://github.com/w3ctag/privacy-principles) | Terms need separate review |

## Remaining evidence

Verify market figures against current primary reports before writing real-world cases. Confirm local privacy and consumer law separately. Check published standards before claiming conformance. Test with consenting beginners and real iOS devices.
