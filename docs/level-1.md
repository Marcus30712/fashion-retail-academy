# Retail Foundations · Level 1

The beginner path follows a blue T-shirt from design to a store. Lessons 1.1 and 1.2 introduce retail and fashion. Lesson 1.3 follows the designer, manufacturer and retailer. The other modules cover distribution and market segments, products, shoppers, financial measures, store operations and workplace communication. Sales figures, product codes and procedures belong to a fictional shop.

Use the curriculum selector to jump to each module. As in the existing engine, Module 1 opens the remaining modules, and lessons within each module follow the displayed order. The recommended path is the next lesson on Home. Review and lesson progress are stored separately for each course.

## Upgrade from release 07

Export the old save in Settings. Import it in release 08 before doing new work. Import replaces local records. The first load or import moves manager lesson 1-3 to 6-3, including completion, review item indexes, current lesson and update history. The marker foundationsRevision = 2 prevents a second move. Previous XP, badges, outfits and bonus practice remain intact. A historical completion badge is retained even if the expanded path is unfinished. Use the current progress count to check the new requirements.

## Verification

Run both course validators, npm test and the Python test suite. The roadmap test compares all 21 lesson titles and IDs with the published chapters. The migration test checks that the new 1-3 can coexist with 6-3 on reload. For an offline upgrade test, finish the original manager lesson with a partial speaking rating, export and import, and verify its review now points to 6-3. Complete the remaining 18 lessons and check the final count.
