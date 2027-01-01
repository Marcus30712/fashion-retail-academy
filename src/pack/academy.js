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
  ["Relaxed", "A roomier cut. A relaxed jacket can leave space for a sweater. Check shoulder movement as well.", "Store floor 1-1"],
  ["Waist", "The measurement around the body where the trousers sit. On a 32 × 30 tag, check the brand’s chart for the waist and inside leg measurements.", "Store floor 4-1"],
  ["Discount", "An amount taken off a price. A 10% discount saves $5 on a $50 shirt. Check which items qualify.", "Store floor 5-1"],
  ["Size swap", "Exchanging an item for another size of the same style. Check the store’s exchange rules and confirm the new size is available.", "Store floor 5-2"],
  ["Revenue", "Sales before expenses. Selling three scarves at $20 each brings in $60.", "1-1"],
  ["COGS", "Cost of goods sold. If those three scarves cost the store $8 each, COGS is $24.", "5-1"],
  ["Gross profit", "Net sales less the cost of goods sold. A $60 sale less $24 in product costs leaves $36 before operating expenses.", "5-1"],
  ["Conversion rate", "Share of visits with a purchase. If 10 of 50 visits lead to sales, conversion is 20%. Count each buying visit once.", "5-3"],
  ["UPT", "Units per transaction. Divide items sold by purchases. Selling 15 items in 10 purchases gives 1.5 items per purchase.", "5-3"],
  ["ATV", "Average transaction value. Divide sales by purchases. Ten purchases worth $300 in total average $30 each.", "5-3"],
  ["POS", "Point of sale. A cashier uses the POS system to scan a jacket and take payment.", "7-1"],
  ["VMD", "Visual merchandising. Grouping a jacket with matching trousers helps shoppers picture an outfit.", "7-1"],
  ["Sell-through", "The share of a stock group sold. Selling 30 of 50 opening units with no deliveries or returns gives 60%.", "9-3"],
  ["Markdown", "A reduction in the selling price. Reducing an $80 coat to $60 is a 25% markdown.", "14-2"],
  ["Break-even", "When sales cover all costs. With a $100 fixed fee and $10 left per sale after variable costs, ten sales cover the fee.", "14-3"],
  ["Lead time", "The wait from ordering to receiving goods. An order placed Monday and received Thursday takes three days.", "39-3"],
  ["Safety stock", "Extra units for delays or unexpected demand. If you expect to sell 20 while waiting and keep six extra, the reorder point is 26.", "39-3"],
  ["Inventory position", "Stock on hand plus confirmed incoming units minus unfilled orders. With 22 on hand, eight incoming and two owed, the position is 28.", "39-3"],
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
  const practice = [], subjects = [];
  const areas = levels.map((level, i) => {
    const id = tracks[i];
    const pack = save.packs?.[id];
    const completed = new Set(pack?.completed_lessons);
    let correct = 0, total = 0, measured = 0;
    for (const module of level.modules) {
      const subject = {number:module.id, title:module.title, correct:0, total:0};
      module.lessons.forEach((title, j) => {
        const lessonId = module.id + "-" + (j + 1);
        const score = pack?.scores?.[lessonId];
        if (!completed.has(lessonId) || !score || !Number.isSafeInteger(score.total) ||
            score.total <= 0 || !Number.isSafeInteger(score.correct) ||
            score.correct < 0 || score.correct > score.total) return;
        correct += score.correct;
        total += score.total;
        measured++;
        subject.correct += score.correct;
        subject.total += score.total;
        if (score.correct < score.total) practice.push({
          id, lessonId, title, topic: module.title, level: i,
          correct: score.correct, total: score.total
        });
      });
      if (subject.total) subjects.push(subject);
    }
    return { correct, total, measured };
  });
  practice.sort((a,b) => a.correct / a.total - b.correct / b.total);
  subjects.sort((a,b) => a.correct / a.total - b.correct / b.total);
  return { areas, subjects, practice: practice.slice(0,3) };
}

// Planning estimate: two minutes for notes, 30 seconds per question and one minute per speaking task.
export function studyMinutes(lesson) {
  return Math.ceil(2 + lesson.itemCount / 2 + lesson.speakCount);
}

export function moduleAward(pack, lessonId, before, after) {
  const module = levels[tracks.indexOf(pack)]?.modules.find(m =>
    m.lessons.some((_, i) => m.id + "-" + (i + 1) === lessonId));
  if (!module || before.includes(lessonId)) return null;
  return module.lessons.every((_, i) => after.includes(module.id + "-" + (i + 1))) ? module : null;
}

export function remainingText(save) {
  const { count, total } = academyProgress(save);
  const n = total - count;
  return n === 0 ? "All core lessons complete" : n + " core lesson" + (n === 1 ? "" : "s") + " left to graduate";
}
