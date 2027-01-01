# Digital Commerce · curriculum and release plan

Planning only, based on 7ee42a0. [72 lesson briefs](lessons.md) · [79 public reference files](sources.md)

## One garment, four jobs

Lina helps Thread Lane launch the blue tee from Retail Foundations. The learner first buys it, then lists it, evaluates the campaign and finally handles a store pickup. Keep the same garment but explicitly label different trading weeks. Use original Lina poses, fictional orders and local exercises. No live checkout, tracking pixels, customer data or external accounts.

Offer a short optional bridge in the original shirt journey. Ask who takes the order and who hands over the item. A customer pays online and collects at a counter. The answer is one online order, one physical handoff. Link to EC01 once released. Never add a required checkpoint to a completed lesson.

| Existing skill | New evidence required |
|---|---|
| Module 12, store conversion and transaction value | EC17 distinguishes purchase sessions from orders and people. |
| Module 13, returns | EC23 separates payment reversal from inspection and restock. |
| Modules 27 and 29, CRM and retention | EC18 fixes the observation window and separates attributed orders from first buyers. |
| Modules 36 and 40, pickup economics and channel integration | EC20–22 require a reservation, a failed pick and release of a single unit. |
| Modules 41 and 43, records and weighted results | EC24 removes duplicate order IDs and weighs service against incremental contribution. |

### Lesson design

Allow direct entry without gating on core completion. Recommend EC01–06 first. Each module moves from recognition through a guided example to a decision. Target 5–8 minutes per lesson, checked with beginners. Introduce at most three new terms per lesson. Expand abbreviations on first use. Provide a formula and worked example before independent math.

Each lesson should have three short notes, five scored prompts and an optional spoken explanation with a model answer. Label the unit in every numeric choice. Explain the likely error behind each alternative. For the final lesson of each course, include the exit task in the existing prompts. Use the current pass and retry rules. No extra scored lesson or compulsory recording. Visual cards must toggle back to the prompt and reset on collapse.

### First vertical slice · EC01.2

Lina receives three requests. A shopper orders through the site and collects in store. A second shopper browses online and buys at the counter. A third saves an item to a wishlist. Ask the learner to sort the cards by order channel. Reveal one online order, one store order and one unsold item. Count each order once. Then change the collection point and ask whether the original order channel changes. The shopper's first contact, order and handoff are three different events. Provide equivalent tap buttons for every drag interaction.

## Delivery order

| Target | Scope | Release check |
|---|---|---|
| 0.66 | Group courses, prototype EC01 with a test fixture, draft bridge | No empty public categories. Compare saved progress and backup round trips before and after. |
| 0.67 | EC01–06 and optional bridge | A beginner can explain checkout, payment pending and split parcels. |
| 0.68 | EC07–12 | Reconcile six SKUs, promotion order, stock holds and one refund. |
| 0.69 | EC13–18 | Independently recompute every metric and challenge one misleading claim. |
| 0.70 | EC19–24 | Verify duplicate release, duplicate refund and failed pickup cases. |
| 0.71 | Ten cases and math practice | Each case has a decision, consequences, rationale and retry. |
| 0.72 | Six visual guides and badges | Keyboard, touch, text alternatives, reset and no duplicate XP. |
| 0.73 | Optional local simulator | Replay identical decisions deterministically, no real payments or external APIs. |

### Course picker and progress contract

Use Core Academy, Digital Commerce and Bonus Courses in that order. Expand the active group, otherwise Core. Show counts and current course on collapsed rows. Keep My progress and Glossary accessible above the groups. Preserve Learn as the route back home. Hide future courses until their content ships. Show the optional digital track as completed lessons out of released lessons with a separate planned total. Award completion only at 72.

Keep the seven core IDs in src/pack/tracks.js unchanged. Its ordered array drives module offsets, releasedLessons and academy progress. Create a separate ordered group for ec-foundations, ec-operations, ec-growth and ec-omnichannel. Use explicit group metadata in the chooser and Lina eligibility. Treat EC01.1 as a display label. Use pack-scoped keys compatible with the existing validator, backups and deep links. Check review queues, bookmarks, glossary and scores for collisions with core and store-floor. Preserve shared XP.

Test fresh, partially completed, core graduate, bonus-only and imported saves. A graduate stays at 144/144 after adding or completing digital courses. Bonus stays at six. A digital-only learner never earns core graduation. Verify 320px width, dark mode, larger text, edge gestures, offline cold launch and cached updates. Run the full existing suite, content validation, production build and physical iPhone Safari checks before release.

## Calculation fixtures

Use USD, exclude tax and shipping from merchandise revenue, state discount order and tie refunds to the original cohort. A zero denominator means unavailable. Round once at display. Distinguish gross profit, contribution after selected variable costs and net profit.

* Campaign A — 10,000 impressions, 200 clicks, $100 spend, ten attributed paid orders, eight new customers and $400 attributed merchandise revenue before returns. CTR 2%, CPC $0.50, order CPA $10, CAC $12.50 only if spend includes all acquisition costs, AOV $40 and ROAS 4×. At $320 in other variable costs, contribution after ads is −$20. Attribution does not prove incremental sales.
* Pilot B — 58 of 70 pickups on time against 85% requires 60 on time. Of 30 pilot orders, 18 replace existing sales with unchanged baseline contribution. Twelve additional orders bring $15 each before pilot costs. All 30 incur $4 each plus $30 total return handling. Incremental contribution is $30. With a positive contribution requirement and the service threshold, revise before expansion.
* Returns C — two units at $30 each, $10 discount allocated evenly. One damaged unit returned gives a $25 refund under the exercise policy and zero sellable units restored. A repeat submission for that unit adds no refund.

## Practice backlog

| Case | Decision and evidence |
|---|---|
| High traffic, weak sales | Compare eligible sessions and purchase sessions before buying traffic. |
| Size M returns | Compare return rates by delivered size with equal observation windows. |
| Free shipping | Calculate the incremental orders needed to cover subsidized shipments. |
| Strong ad revenue, negative contribution | Reconcile Campaign A before increasing spend. |
| Last unit conflict | Confirm one reservation and offer an alternative for the second order. |
| Creator traffic spike | Cap promises to verified stock and packing capacity. |
| Color mismatch | Compare the listing against the sample and correct the misleading image. |
| Checkout abandonment | Test one shipping-cost disclosure change and monitor completion. |
| Platform price conflict | Reconcile the promotion terms and net proceeds by channel. |
| End-of-season clearance | Compare expected contribution and remaining units after markdown. |

Visual guides: variant grid, product page, checkout funnel, parcel timeline, campaign waterfall and stock ledger. Badge triggers: each of four course completions, all fulfillment practice cases tagged EC12/20/21/23, and all 72 lessons. Make awards retroactive and idempotent. For the simulator, offer one decision per week for four weeks. Track orders, stock, contribution and service. Display demand assumptions and the calculation after each choice. Keep simulation scores outside graduation.

## Editorial gates

References support the concepts beside each task. Numeric inputs, service thresholds and policies are fictional. Vendor schemas describe examples, not universal rules. The source scan does not establish licensing clearance or learning effectiveness. Before publishing, add exact section links for each factual claim, record edition and license, and independently solve all prompts. Keep accessible plain-language alternatives offline.

Further checks remain open for local return rights, creator disclosures, textile labeling, consent and search guidance. Identify the target jurisdiction before making legal claims. Direct access to Google Analytics documentation, Shopify Help, FTC and W3C web pages was restricted during planning. WAI source files were accessible. Defer unsupported claims about search ranking, platform attribution defaults and local deadlines. Do not copy vendor screens or textbook questions.
