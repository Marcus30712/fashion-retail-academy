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
  ["Operating expenses", "Costs of running the store, such as rent and wages. Deduct them from gross profit to find operating profit in this case.", "5-1"],
  ["Reorder point", "The stock level that signals a need to order. Four units a day for three days plus two spare units gives a trigger of 14.", "10-2"],
  ["Stockout", "A time when a requested item is unavailable. A shop can have ten shirts and still have a stockout in medium.", "10-3"],
  ["Bottleneck", "The step that limits output. Two fitting rooms can slow the whole queue even if the checkout is free.", "11-3"],
  ["Escalation", "Taking an issue to a person authorized to decide it. Ask a manager before offering an exception to the refund policy.", "13-2"],
  ["Shrinkage", "A shortage between recorded and counted stock. If records show 50 units and a recount finds 48, investigate the two-unit gap before assigning a cause.", "22-1"],
  ["Cohort", "People grouped by a shared event. Follow customers who first bought in May to see how many buy again.", "29-1"],
  ["Retention", "The share of an original group that stays active. If 32 of 40 stay active, retention is 80%. Keep the activity rule consistent.", "29-1"],
  ["CAC", "Customer acquisition cost. Spending $300 to gain ten new customers gives an average acquisition cost of $30 per customer.", "29-2"],
  ["Variable cost", "A cost that changes with volume. Packaging at $2 per shipment costs $20 for ten shipments.", "29-2"],
  ["Confidentiality", "Keeping private information within authorized channels. Avoid naming another client when explaining that a room is reserved.", "32-3"],
  ["Fixed cost", "A cost unchanged over the period and volume considered. A $300 monthly station fee stays the same for 10 or 20 orders.", "36-2"],
  ["Backorders", "Customer orders still waiting for stock. If two incoming units are already promised, exclude them from the amount available for new orders.", "39-3"],
  ["Fulfillment", "Getting a purchase to the buyer. A pickup order moves through picking, packing and handover.", "40-1"],
  ["OMS", "Order management system. When a shopper chooses pickup, the OMS tracks which store will prepare the order and its status.", "41-1"],
  ["Stock ledger", "The history of inventory movements. Starting with eight shirts, receiving four and selling one leaves eleven.", "41-1"],
  ["Weighted rate", "A combined rate that reflects group sizes. If shops prepare 9 of 10 and 1 of 2 orders on time, the chain rate is 10 of 12, or 83.3%.", "43-2"],
  ["Incremental profit", "The change in profit caused by a decision. If a shift earns $300 instead of $240, the increase is $60.", "48-2"],
  ["Retail", "Selling goods to the people who will use them. A shop selling one shirt to a commuter is retail.", "1-1"],
  ["Final customer", "The buyer chooses a product for personal use or as a gift. A shopper buying eight scarves for friends is still a final customer.", "1-1"],
  ["Reseller", "A buyer who plans to sell the goods again. A boutique buying just two scarves for its shelves is a reseller.", "1-1"],
  ["Transfer", "Moving stock between locations of the same business. Sending a coat from one branch to another changes where it sits without creating a customer sale.", "1-1"],
  ["Stock", "Goods the shop holds for sale. If the shelf has six blue shirts and the stockroom has four more, the shop holds ten.", "1-2"],
  ["Range", "The selection a shop offers. Ten identical shirts add quantity. Adding a second color gives shoppers another choice.", "1-2"],
  ["Market segment", "A group of buyers with a shared need. Shoppers who spend long shifts standing may all look for cushioned shoes.", "1-2"],
  ["Fit", "How a garment sits and moves on the body. Two size M shirts can fit differently across the shoulders.", "1-2"],
  ["Designer", "The person who plans the garment. A designer may specify a longer sleeve and choose where the cuff ends.", "1-3"],
  ["Manufacturer", "The business that makes the product. A factory cuts fabric and sews it into shirts using the design.", "1-3"],
  ["Retailer", "A business that sells to final customers. A shop selling shirts to people who wear them is a retailer.", "1-3"],
  ["Supply chain", "The steps and organizations that get a product to the shopper. Follow a shirt from a fabric mill to a factory, warehouse and shop.", "2-1"],
  ["Supplier", "A business that provides goods or materials. A mill supplying denim to a jeans factory is one example.", "2-1"],
  ["Distribution center", "A facility that receives and sends out goods. One delivery of 60 shirts might be divided into 20 for each of three stores.", "2-1"],
  ["Direct sale", "The brand sells to the shopper itself. Buying from the brand’s own website is one example.", "2-2"],
  ["Marketplace", "A platform where different sellers list goods. Check who sells and ships the jacket before promising a return.", "2-2"],
  ["Affordable", "A positioning that keeps prices within reach of many intended buyers. Compare the price of a basic tee with the shopper’s budget.", "2-3"],
  ["Premium", "A brand may charge more for a specific benefit. A densely woven shirt gives a salesperson a feature to demonstrate.", "2-3"],
  ["Luxury", "A positioning often built on scarcity, craftsmanship or personal service. A limited collection may come with private fittings.", "2-3"],
  ["Apparel", "Clothing worn on the body. A jacket belongs in apparel while the matching boots belong in footwear.", "3-1"],
  ["Footwear", "Products worn on the feet, such as sandals, trainers and boots. Check the store’s category list for unusual products.", "3-1"],
  ["Accessories", "Items that complement an outfit. A belt and a handbag can sit in separate sections of the same accessories department.", "3-1"],
  ["Fiber", "A strand of material used to make textiles. Cotton fibers can be spun into yarn, then knitted into a T-shirt.", "3-2"],
  ["Knit", "Fabric formed from loops of yarn. Look closely at a sweater to see rows of loops. The fiber label tells you what the yarn contains.", "3-2"],
  ["Seam", "The join between pieces of fabric. Check the side of a shirt for loose stitches where the front meets the back.", "3-2"],
  ["Season", "A selling period shaped by weather or a retail calendar. A rainwear season can begin before the first heavy rain.", "3-3"],
  ["Trend", "A change in preferences over time. Several weeks of growing demand for wide trousers give stronger evidence than one request.", "3-3"],
  ["Life cycle", "The stages a product moves through. A new cut may attract early interest, grow in popularity and later sell more slowly.", "3-3"],
  ["Functional need", "A job the product must do. A commuter who cycles to work may need a jacket that keeps rain out.", "4-1"],
  ["Emotional motive", "A feeling behind a purchase. A shopper may want to feel confident at a first interview.", "4-1"],
  ["Constraint", "A limit on the choice. A $70 budget rules out an $85 pair even if the fit is perfect.", "4-1"],
  ["Open question", "An invitation to describe a need. Try “What will you be doing in these shoes?” and listen for details.", "4-2"],
  ["Confirmation", "Checking that you understood the shopper. Try “You need black flats under $70 for long shifts. Is that right?”", "4-2"],
  ["Expectation", "What the shopper believes will happen. If a parcel is expected on Friday, check the delivery promise before agreeing.", "4-2"],
  ["Touchpoint", "One interaction with the store or brand. A product page, fitting room visit and pickup email are three separate touchpoints.", "4-3"],
  ["After-sales service", "Help after the purchase. Explaining how to wash a new sweater is one example.", "4-3"],
  ["Operating profit", "Gross profit less operating expenses. If $120 remains after product costs and running the store costs $50, operating profit is $70.", "5-1"],
  ["Markup rate", "Gross profit divided by product cost. Buy for $8 and sell for $10. The $2 gain is 25% of cost but only 20% of the selling price.", "5-2"],
  ["Transaction", "A completed purchase in this lesson. A shirt and belt on one receipt count as two units in one transaction.", "5-3"],
  ["Stockroom", "A storage area away from the selling space. An empty shelf can still have a matching item in the stockroom.", "6-1"],
  ["Sales floor", "The part of the store where customers browse. Moving a coat from storage to the sales floor leaves total store stock unchanged.", "6-1"],
  ["Handover", "Passing unfinished work to the next shift. Include the reserved item, pickup time and who will check it.", "6-2"],
  ["Sales target", "The sales amount a team aims for in a period. With $420 sold against a $600 daily target, the gap is $180.", "6-3"],
  ["Variant", "One version of a product. A blue medium and a blue large belong to the same shirt style but need different stock records.", "7-1"],
  ["Observation", "Something you checked directly. “I counted two jackets on the rail” says exactly what you saw and where.", "7-2"],
  ["Estimate", "A prediction based on available facts. “About ten minutes” gives a likely wait without guaranteeing a finish time.", "7-2"],
  ["Commitment", "A promise you can keep. You can promise to check by noon even if you cannot guarantee delivery today.", "7-2"],
  ["Availability", "Whether the item can actually be sold now. The last unit might already be reserved for another shopper.", "7-3"],
  ["Follow-up", "A later action to complete a request. Agree when to call the shopper and record who will make the call.", "7-3"],
  ["SOP", "Standard operating procedure. A receiving checklist might require you to count each size before recording a delivery.", "15-1"],
  ["VIP", "Very important person. A client might receive a private appointment. Keep the booking confidential.", "32-3"],
  ["MAE", "Mean absolute error. Missing a forecast by 1 unit one week and 5 the next gives an average miss of 3 units, regardless of direction.", "41-3"],
  ["Relaxed", "A roomier cut. A relaxed jacket can leave space for a sweater. Check shoulder movement as well.", "Store floor 1-1"],
  ["Waist", "The measurement around the body where the trousers sit. On a 32 × 30 tag, check the brand’s chart for the waist and inside leg measurements.", "Store floor 4-1"],
  ["Discount", "An amount taken off a price. A 10% discount saves $5 on a $50 shirt. Check which items qualify.", "Store floor 5-1"],
  ["Size swap", "Exchanging an item for another size of the same style. Check the store’s exchange rules and confirm the new size is available.", "Store floor 5-2"],
  ["Revenue", "Sales earned before expenses. Three scarves sold on credit at $20 each earn $60 in revenue even if the cash arrives later.", "1-1"],
  ["COGS", "Cost of goods sold. If those three scarves cost the store $8 each, COGS is $24.", "5-1"],
  ["Gross profit", "Net sales less the cost of goods sold. A $60 sale less $24 in product costs leaves $36 before operating expenses.", "5-1"],
  ["Conversion rate", "Share of visits with a purchase. If 10 of 50 visits lead to sales, conversion is 20%. Count each buying visit once.", "5-3"],
  ["UPT", "Units per transaction. Divide items sold by purchases. Selling 15 items in 10 purchases gives 1.5 items per purchase.", "5-3"],
  ["ATV", "Average transaction value. Divide sales by purchases. Ten purchases worth $300 in total average $30 each.", "5-3"],
  ["POS", "Point of sale. A cashier uses the POS system to scan a jacket and take payment.", "7-1"],
  ["VMD", "Visual merchandising. Grouping a jacket with matching trousers helps shoppers picture an outfit.", "7-1"],
  ["Sell-through", "The share of a stock group sold. Selling 30 of 50 opening units with no deliveries or returns gives 60%.", "9-3"],
  ["Markdown", "A reduction in the selling price. Reducing an $80 coat to $60 is a 25% markdown.", "5-2"],
  ["Contribution", "Sales less variable costs. A $50 sale with $35 in variable costs contributes $15 toward fixed costs and then profit.", "36-2"],
  ["Break-even", "When sales cover all costs. With a $100 fixed fee and $10 left per sale after variable costs, ten sales cover the fee.", "36-2"],
  ["Lead time", "The wait from ordering to receiving goods. An order placed Monday and received Thursday takes three days.", "10-2"],
  ["Safety stock", "Extra units for delays or unexpected demand. If you expect to sell 20 while waiting and keep six extra, the reorder point is 26.", "10-2"],
  ["Inventory position", "Stock on hand plus confirmed incoming units minus unfilled orders. With 22 on hand, eight incoming and two owed, the position is 28.", "39-3"],
  ["Wholesale", "Selling to a business for resale. A supplier selling shirts to a shop is an example.", "1-1"],
  ["SKU", "Stock keeping unit. A code for one specific variant, such as a blue shirt in size M.", "7-1"],
  ["KPI", "Key performance indicator. A measure linked to a goal, such as the percentage of orders ready on time.", "5-3"],
  ["Gross margin rate", "Gross profit divided by net sales. A $10 sale with an $8 product cost gives a 20% margin. Markup uses cost and is 25%.", "5-2"],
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
