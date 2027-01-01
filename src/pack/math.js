export const groups = ["Sales & traffic", "Pricing & profit", "Stock & planning"];

export const drills = [
  ["conversion", "Conversion rate", "%", "Lina counts 120 visits and 30 visits with a purchase. Each visit has at most one purchase. What percentage of visits led to a sale?",
    "Visits with a purchase ÷ total visits × 100", 30 / 120 * 100, "30 ÷ 120 × 100", "One in four visits led to a sale. Count each buying visit once, even if it produces two receipts."],
  ["upt", "Units per transaction", "items", "The team sold 45 items on 30 receipts. How many items were sold per transaction (UPT)?",
    "Items sold ÷ transactions", 45 / 30, "45 ÷ 30", "An average can include a fraction even when each receipt lists whole items."],
  ["atv", "Average transaction value", "$", "Thirty purchases generated $1,260 in sales. What was the average transaction value (ATV)?",
    "Sales ÷ transactions", 1260 / 30, "1,260 ÷ 30", "The average receipt was $42. Dividing by items would give the average price per item."],
  ["growth", "Sales growth", "%", "Sales rose from $800 last Saturday to $920 this Saturday. By what percentage did sales grow?",
    "Change in sales ÷ earlier sales × 100", (920-800)/800*100, "(920 − 800) ÷ 800 × 100", "Use the earlier Saturday as the base. Compare traffic and basket size before explaining the increase."],
  ["pace", "Hourly sales target", "$/hour", "The daily goal is $1,500. The store has made $960 with three hours left. What average hourly sales over the remaining three hours would meet the goal?",
    "Remaining sales gap ÷ hours left", (1500-960)/3, "(1,500 − 960) ÷ 3", "Use this pace as a checkpoint. Sales can vary from hour to hour."],
  ["profit", "Gross profit", "$", "A rack of shirts generated $720 in net sales. The shirts sold cost the store $432. What gross profit remains?",
    "Net sales − cost of goods sold", 720-432, "720 − 432", "The store still needs to cover rent, staffing and other operating expenses."],
  ["margin", "Gross margin rate", "%", "The store sells a jacket for $100. It cost $60. What percentage of the selling price is gross profit?",
    "Gross profit ÷ selling price × 100", (100-60)/100*100, "(100 − 60) ÷ 100 × 100", "For each dollar in sales, 40 cents remain before operating expenses."],
  ["markup", "Markup on cost", "%", "A bag costs the shop $40 and sells for $70. What is its markup as a percentage of cost?",
    "Gross profit ÷ cost × 100", (70-40)/40*100, "(70 − 40) ÷ 40 × 100", "The $30 difference is three quarters of cost. Margin would use $70 as its base."],
  ["discount", "Sequential discounts", "$", "A $100 dress is marked down 20%. An extra 10% discount applies to the reduced price. What does the customer pay before tax?",
    "Original price × fraction kept after each discount", 100*.8*.9, "100 × 0.80 × 0.90", "The second saving is $8. The two reductions save $28 altogether."],
  ["break-even", "Break-even volume", "bags", "A pop-up pays a fixed $310 event fee regardless of sales. Each bag sells for $50 and costs $30 in variable expenses. How many whole bags must sell to cover the fixed cost?",
    "Fixed cost ÷ contribution per bag, rounded up", Math.ceil(310/(50-30)), "310 ÷ (50 − 30) = 15.5, rounded up", "Fifteen bags leave a $10 shortfall. Sixteen cover the fee with $10 left. This is the first whole-unit volume without a loss."],
  ["sell-through", "Sell-through", "%", "A new collection starts with 80 jackets. The shop sells 52 with no returns or deliveries. What percentage of opening stock sold?",
    "Units sold ÷ opening units × 100", 52/80*100, "52 ÷ 80 × 100", "There are 28 left. Check size availability before ordering more."],
  ["cover", "Weeks of supply", "weeks", "Lina has 54 scarves available and expects to sell 12 per week. How long will stock last at that pace?",
    "Available units ÷ weekly demand", 54/12, "54 ÷ 12", "Compare this estimate with delivery time and allow for unexpected demand."],
  ["reorder", "Reorder point", "pairs", "Assume steady sales of six pairs of socks a day. Delivery takes four days. Keep eight extra pairs as safety stock, a buffer against delays or higher demand. At what inventory position should you reorder?",
    "Daily demand × delivery days + safety stock", 6*4+8, "6 × 4 + 8", "At or below this threshold, check for open orders. Inventory position includes confirmed incoming units and deducts backorders."],
  ["turnover", "Inventory turnover", "turns", "Annual cost of goods sold was $36,000. Average inventory at cost over that same year was $9,000. How many times did inventory turn over this year?",
    "Annual cost of goods sold ÷ average inventory at cost", 36000/9000, "36,000 ÷ 9,000", "The shop sold the cost equivalent of its average inventory four times. Check for stockouts as well."],
  ["gmroi", "Return on inventory", "$ per $1", "Annual gross profit was $18,000. Over the same year, the stock held by the shop cost an average of $12,000. What gross margin return on inventory investment (GMROI) did the shop earn per dollar invested?",
    "Gross profit ÷ average inventory at cost", 18000/12000, "18,000 ÷ 12,000", "Each dollar tied up in average inventory generated $1.50 in gross profit before operating expenses."]
].map(([id, title, unit, question, formula, answer, steps, meaning]) =>
  ({ id, title, unit, question, formula, answer, steps, meaning }));

export function solved(save) {
  const ids = Array.isArray(save.mathSolved) ? save.mathSolved : [];
  return drills.filter(d => ids.includes(d.id)).map(d => d.id);
}

export function parseAnswer(raw) {
  const value = raw.trim().replace(",", ".");
  return /^\d{1,8}(\.\d{1,2})?$/.test(value) ? Number(value) : null;
}

// The first line guides an attempt. Reveal the second line only in the solution.
export const guidance = {
  conversion: ["Count visits that ended in a purchase. Use all visits as the base.", "30 ÷ 120 = 0.25. Multiply by 100 to express the share as a percentage."],
  upt: ["Each receipt represents one transaction. Share the items across the receipts.", "Give each of the 30 receipts one item. The remaining 15 add half an item per receipt on average."],
  atv: ["Find the money spent per purchase. Use the number of receipts, even if each covers several items.", "$1,200 across 30 purchases gives $40 each. The remaining $60 adds $2 each."],
  growth: ["Find the increase first. Compare it with the earlier sales figure.", "$920 − $800 = $120. Divide $120 by $800 to get 0.15, then convert to a percentage."],
  pace: ["Find the amount still needed and share it across the remaining hours.", "$1,500 − $960 = $540. Spread that gap evenly over three hours."],
  profit: ["Net sales already reflect returns and discounts. Deduct the cost of the shirts that sold.", "Subtract $400 from $720 to leave $320. Deduct the remaining $32."],
  margin: ["Find gross profit first. For margin, the selling price represents 100%.", "$100 − $60 = $40. Compare that $40 with the $100 sale."],
  markup: ["Find the profit on one bag. For markup on cost, the purchase cost represents 100%.", "$70 − $40 = $30. Dividing $30 by $40 gives 0.75. Convert it to a percentage."],
  discount: ["Apply the first discount and use the new price for the second one.", "Take $20 off $100 to get $80. Ten percent of $80 is $8. Subtract that from $80."],
  "break-even": ["Contribution per bag is the selling price minus the variable cost per bag. Each contribution helps cover the event fee.", "$50 − $30 leaves $20 per bag. Divide $310 by $20 and round up because only whole bags can be sold."],
  "sell-through": ["The opening stock is the number available at the start. Use it as your base.", "52 ÷ 80 = 0.65. Multiply by 100 to express the share sold as a percentage."],
  cover: ["Find how many groups of one week’s demand fit into the available stock.", "Four weeks use 48 scarves. The remaining 6 cover half of another week at 12 per week."],
  reorder: ["Inventory position includes stock on hand plus confirmed incoming stock minus backorders. Find the trigger for ordering more.", "Four days at six pairs per day require 24 pairs. Add the eight extra pairs once."],
  turnover: ["Use costs for both amounts. Count how often the average stock value fits into the annual cost of goods sold.", "Divide both dollar values by 1,000. The ratio stays the same, leaving 36 divided by 9."],
  gmroi: ["For each dollar invested in stock, find the gross profit earned. Keep inventory at cost.", "Divide both amounts by 6,000. That leaves $3 of gross profit for every $2 invested. Divide by two to get the return per dollar."]
};
