# Curriculum review · v0.22.0

The learner starts with no retail experience. The published path has 48 core modules, 144 core lessons and six bonus lessons. The five bonus chapters use a separate ID space. Keep the course ID when comparing records.

| Path | Lessons | Readiness check and field application |
|---|---:|---|
| Foundations · 1–7 | 21 | Follow a shirt through the supply chain before interpreting a till report. Explain why a purchase with three items still counts as one transaction. |
| Affordable · 8–15 | 24 | Use those units to check stock and promotions. Verify holds and damaged items before promising a pickup. |
| Management · 16–23 | 24 | Move from one task to staffing a shift. Test a coverage plan against breaks and arrival peaks. Report both the rate gap and service impact. |
| Premium · 24–29 | 18 | Compare total cost for a specific customer. Separate repeat buyers, orders and retained customers before forecasting value. |
| Luxury · 30–35 | 18 | Apply the earlier service skills to privacy and scarcity. Require documentary support before describing provenance or availability. |
| Strategy · 36–43 | 24 | Reconcile sales and stock before calculating a buying budget. Pool eligible orders before comparing branches. |
| Simulation · 44–48 | 15 | Check stock, labor capacity and demand together. A profitable plan can still fail the guest or team target. |
| Your first shift | 6 | Recommended after module 7. Apply needs discovery, stock checks and sales measures in one shift. Exchange rules are specific to this exercise. |

## Corrections

- The 123 lessons in levels 2–7 repeated a question explanation as their first takeaway. Each now starts with a field action. Worked solutions remain in question feedback.
- Lessons 5-1 and 5-3 introduce COGS, P&L and KPI. Later examples clarify stock bases, rounding, percentage points, time windows and forecast error.
- In 29-1, 15 of 50 buyers buying again gives 30% repeat purchase. In a separate example, 32 of 40 starting customers still active gives 80% retention. A visit alone does not establish another sale.
- In 29-2, six orders contributing $45 each less a single $30 acquisition cost yield $240. This is an undiscounted case estimate before fixed overhead.
- Review and bonus exercises now let the learner reopen the case notes without leaving the question. Existing lesson IDs and exercise positions are unchanged.

## Evidence and limits

Run `python -m pytest tests/curriculum_test.py -q` for the cross-course checks. They cover 472 notes and 903 exercises, including 154 speaking prompts. They check reference IDs and locations, exact duplicate notes and explanations, and core matching and ordering keys against the notes. The 40 calculation checks use independently specified examples. Update those fixtures when changing case inputs.

The offline browser walkthrough uses the stored answers, self-rates speaking as complete and shortens the feedback pause. It checks delivery and progression. It cannot establish pedagogical effectiveness or the correctness of every answer. Matching and ordering retain common instructions across modules. A future assessment should test transfer with unfamiliar examples and measure performance with beginners.

The shop names, policies and inputs are fictional. The external bibliography contains O*NET profiles 41-1011.00 and 41-2031.00 for occupational context and OpenStax Prealgebra 2e section 5.6 for ratios. The network denied access to all three pages during this review. Their current text and availability remain unverified. Levels 2–7 cite internal cases. Independent subject review is still needed before treating their assumptions as industry benchmarks.
