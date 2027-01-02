// Stable requirements keep past completions valid when new courses are released.
const courses = [
  ["ec-foundations", 1, "Digital Starter", "E-Commerce Foundations"],
  ["ec-operations", 7, "Product Specialist", "Fashion E-Commerce Operations"],
  ["ec-growth", 13, "Growth Analyst", "Digital Marketing & Growth"],
  ["ec-omnichannel", 19, "Omnichannel Manager", "Omnichannel Retail"]
];
const fulfillment = new Set([12, 20, 21, 23]);

export function digitalBadges(save) {
  const result = [];
  let fulfilled = 0, totalDone = 0;
  function add(name, requirement, count, total) {
    result.push({ name, requirement, count, total, earned: count === total });
  }
  for (const [slug, first, name, course] of courses) {
    const ids = save.packs?.[slug]?.completed_lessons;
    const done = new Set(Array.isArray(ids) ? ids : []);
    let count = 0;
    for (let m = first; m < first + 6; m++) {
      for (let i = 1; i <= 3; i++) {
        if (!done.has("EC" + String(m).padStart(2, "0") + "." + i)) continue;
        count++;
        if (fulfillment.has(m)) fulfilled++;
      }
    }
    totalDone += count;
    add(name, course, count, 18);
  }
  add("Fulfillment Expert", "EC12, EC20, EC21 and EC23", fulfilled, 12);
  add("Digital Retail Master", "All four digital courses", totalDone, 72);
  return result;
}
