import { levels } from "./roadmap.js";
import { tracks, releasedLessons } from "./tracks.js";

export function academyProgress(save) {
  const rows = levels.map((level, i) => {
    const id = tracks[i];
    const completed = new Set(save.packs?.[id]?.completed_lessons || []);
    const lessons = level.modules.flatMap(m => m.lessons.map((title, j) => ({ id: m.id + "-" + (j + 1), title })));
    const next = lessons.find(l => !completed.has(l.id));
    const count = lessons.filter(l => completed.has(l.id)).length;
    return { id, name: level.name, number: i + 1, count, total: lessons.length, next };
  });
  const count = rows.reduce((sum, row) => sum + row.count, 0);
  return { rows, count, total: releasedLessons, graduated: count === releasedLessons };
}

export const coaching = [
  "Follow one piece of clothing from the maker to the shopper. Who buys it for their own use?",
  "Before promising a size, subtract damaged goods and active holds from the physical count.",
  "When a rate changes, check both the numerator and denominator before assigning a cause.",
  "Ask how often the customer will wear the item. Include care costs when comparing options.",
  "Separate what the workshop record confirms from what you are assuming.",
  "Compare branches by adding eligible orders before calculating the combined rate.",
  "Try the five shifts twice. Change just one choice and compare profit, guests and team health."
];

export const starterTerms = [
  ["Retail", "Selling goods to the people who will use them. A shop selling one shirt to a commuter is retail.", "1-1"],
  ["Wholesale", "Selling to a business for resale. A supplier selling shirts to a shop is an example.", "1-1"],
  ["SKU", "Stock keeping unit. A code for one specific variant, such as a blue shirt in size M.", "7-1"],
  ["KPI", "Key performance indicator. A measure linked to a goal, such as the percentage of orders ready on time.", "21-1"],
  ["Gross margin rate", "Gross profit divided by net sales. A $60 sale with a $36 product cost gives a 40% margin.", "20-2"],
  ["CLV", "Customer lifetime value. In this simplified case, expected contribution across purchases less acquisition cost.", "29-2"],
  ["OTB", "Open-to-buy. The buying allowance remaining after planned receipts are reduced by existing orders.", "38-1"],
  ["Omnichannel", "Connecting channels so a shopper can order online and collect in a store without buying twice.", "40-1"],
  ["AI", "Artificial intelligence. Compare its forecasts with a simple reference method before acting.", "41-3"]
];

// Each completed core lesson contributes its latest first-attempt results once.
export function learningReport(save) {
  const practice = [];
  const areas = levels.map((level, i) => {
    const id = tracks[i];
    const pack = save.packs?.[id];
    const completed = new Set(pack?.completed_lessons);
    let correct = 0, total = 0, measured = 0;
    for (const module of level.modules) {
      module.lessons.forEach((title, j) => {
        const lessonId = module.id + "-" + (j + 1);
        const score = pack?.scores?.[lessonId];
        if (!completed.has(lessonId) || !score || !Number.isSafeInteger(score.total) ||
            score.total <= 0 || !Number.isSafeInteger(score.correct) ||
            score.correct < 0 || score.correct > score.total) return;
        correct += score.correct;
        total += score.total;
        measured++;
        if (score.correct < score.total) practice.push({
          id, lessonId, title, topic: module.title, level: i,
          correct: score.correct, total: score.total
        });
      });
    }
    return { correct, total, measured };
  });
  practice.sort((a,b) => a.correct / a.total - b.correct / b.total);
  return { areas, practice: practice.slice(0,3) };
}
