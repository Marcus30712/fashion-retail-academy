# Curriculum review · 0.29.0

Baseline ac193c2. The eight English packs contain 144 core lessons and six store-floor lessons. The example pack is outside the published course.

## Progression and feedback

Keep the seven-level sequence. Learners first distinguish visits, transactions and items in 5-3. They compare rates in 21-2 and diagnose a sales gap in 47-1. The optional store-floor lesson 3-1 now explains how to count a visit with multiple receipts. A single buying visit still counts once. The simulation states its one-transaction assumption and defines average ticket.

The advanced traffic case previously repeated the figures from 47-1. Now traffic rises by 40 visits while buying visits fall by eight. Sales move from 48 × $45 = $2,160 to 40 × $45 = $1,800. Conversion falls from 30% to 20%, a ten percentage point decline. The sales gap is $360. Neither queues nor unavailable sizes are proven causes.

The coat transfer assumes stable demand. The size comparison makes all six days of Large availability explicit. Lesson 39-3 now defines lead time and gives an arrival date for the inbound order. Speaking prompts 34-3 and 46-1 now distinguish a gift exchange from a reservation. Both protect customer privacy.

## Verification and limits

- Run tools/check_pack.py for each pack and pytest on tests/curriculum_test.py. The duplicate check compares normalized question text and exercise content across packs, ignoring choice order. Similar ideas with different wording still need editorial review.
- Run npm test. The traffic regression derives both conversion rates and the revenue gap from the brief. All 15 Retail Math answers were recalculated. Fixed fees, contribution, safety stock and the GMROI time period were clarified. No answer indices, lesson IDs or unlock rules changed.
- The review combines automated coverage and targeted reading. It does not establish field accuracy for every fictional policy or measure beginner difficulty. For a learner trial, ask participants to explain why more visits can coincide with lower sales and why two receipts can count as one buying visit.
