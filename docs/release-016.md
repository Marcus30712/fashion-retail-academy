# Release 0.16 · Learning tools and launch checks

## Learner flow

Open My progress on the course chooser or home screen. The recommended level is the first unfinished level in curriculum order. Course selection remains open. The count uses distinct valid lesson IDs within each assigned pack. Bonus lessons, XP, replayed shifts and votes in speaking practice do not replace missing core lessons.

Finish a level to open its certificate. Complete 144 core lessons to unlock the graduation certificate. These are personal records derived from a local save, with no independent identity check or accreditation. The date is the local issue date. The optional name is displayed for printing and is not written into the save. Use the print dialog to save a PDF on supported devices.

Glossary reads matching activities and starter definitions on demand. It searches English words, descriptions and lesson IDs. Expand other lesson references to compare meanings. The glossary contains 354 distinct case-insensitive labels in this release. New learning tools use English.

## Editorial review

The release contains 144 core lessons with 864 activities, plus six bonus lessons with 39 activities. Automated checks verify chapter structure, roadmap IDs, learning goals, cards, speaking tasks, explanations or models, and distinct options. Representative calculation checks cover margins, order-weighted rates, forecast scenarios and the five-shift challenge. These checks do not validate every numerical claim or establish educational effectiveness.

For a first-time learner, begin with 1-1. Check understanding of retail versus resale before introducing SKU and margin. The longest foundation note is 67 English words. Observe a novice reading 1-1, calculating margin in 5-2 and interpreting a regional rate in 43-2. Ask for a spoken explanation of the denominator. Record confusing terms and revisit pacing with a retail educator. This field review is pending.

## Release checklist

- Keep the existing storage ID. Back up saves through Settings before changing file, origin or device. Import replaces the destination save.
- Run npm test, python3 -m pytest tests -q and the pack checker for each shipped pack. Build the site with python3 build.py and the portable file with python3 build.py --standalone --out direct.
- Publish only the generated web build when authorized. The existing Pages workflow can deploy a push to main. Check Pages source, repository visibility, asset rights, HTTPS and user approval before publication. Do not publish test saves, development directories or the standalone file as a PWA.
- Test Safari on an actual iPhone after an authorized HTTPS deployment. Open the site, use Share → Add to Home Screen, launch online, check icons and safe areas, reload offline and export a test save. Check import, printing, and service worker upgrade on that device. A separate installation can have separate storage.
- Keep the previous web bundle for rollback. On update, publish all referenced chapter files before replacing the entry page and service worker. Verify cached lessons refresh after old tabs close.
