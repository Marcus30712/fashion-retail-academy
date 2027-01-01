// Wardrobe purchases stay archived. Only unlocked learning cases reduce spendable XP.
export const cases = [
  ["fit", 30, "Fitting room tip", "A shopper rejects two jackets in the same size. What should you ask before bringing a third?", "Ask what felt wrong about the fit, style or fabric. If movement was the issue, ask where it felt restricted. If the shoulders fit but the sleeves pull, compare sleeve cuts before sizing up."],
  ["stock", 50, "Stockout case", "A shop sold 12 medium tees and 20 small ones. Medium sold out on Tuesday. Which size has stronger demand?", "Sales alone cannot tell us. Compare sales per in-stock day and log requests after stockouts before adjusting the size mix."],
  ["margin", 50, "Markdown math", "A coat costs $60 and sells for $100. After a 20% markdown, how many coats match the gross profit from 10 full-price sales?", "20 coats. Gross profit drops from $40 to $20 per coat. The original $400 requires twice as many sales."],
  ["queue", 100, "Peak-hour decision", "A queue is growing while two associates restock. How can you test whether a second register is worth opening?", "Check required floor cover and breaks first. If coverage allows, move one trained associate to checkout for 15 minutes. Compare wait time and abandoned queues with a similar peak period. Check shelf gaps before extending the switch."],
  ["pop-up", 200, "Pop-up planning", "A two-day pop-up costs $600. Each bag sells for $50 and costs $30. You expect 40 sales. What if demand falls by 25%?", "At 40 sales, contribution is $800 and profit is $200. At 30 sales, contribution exactly covers the $600 fee. Negotiate a lower fee or test preorders before committing."],
  ["care", 30, "Care label check", "A commuter wants a machine-washable coat. The shell is cotton but the sewn-in label says dry clean only. What should you recommend?", "Use the instructions for the finished coat. Linings and trims can need different care from the shell. Show a second coat with a machine-washable label and check the temperature limit together."],
  ["gift", 30, "Gift exchange", "A shopper is buying a gift today, 24 days before a birthday. Your fictional store allows size exchanges within 21 days of purchase. Would a gift receipt solve the timing problem?", "The deadline passes three days before the birthday. A gift receipt proves purchase but does not extend the window. Explain the dates and offer a later purchase or a gift card after checking its terms."],
  ["handoff", 30, "A reliable handoff", "A shopper needs a suit by Friday. The tailor can assess it tomorrow but has not promised a finish date. What should the next shift know?", "Record the required date, the alteration requested and the agreed contact method. Assign someone to call after the assessment. Promise an update tomorrow and check a ready-to-wear alternative today."],
  ["returns", 50, "The returns gap", "A campaign generated $4,000 in sales and $800 in returns. A comparable earlier campaign generated $3,500 and $175 in returns. Both return windows have closed. Which produced higher net sales?", "The earlier campaign led by $125. It retained $3,325 against $3,200 for the new campaign. Compare return reasons by style and size before increasing the advertising budget."],
  ["size-mix", 50, "A better size mix", "A buyer needs 60 tees. In a fully stocked trial, shoppers bought 10 small, 20 medium and 10 large. A supplier proposes 20 of each. How would you adjust the order?", "A trial-based split is 15 small, 30 medium and 15 large. Medium accounted for half of the 40 sales. Recheck after the first delivery because a short trial may attract a different mix of shoppers."],
  ["display-test", 50, "Window display test", "Before a window change, 60 of 300 passersby entered. Afterward, 80 of 500 entered. Did the window attract a larger share of passing traffic?", "Entry share fell from 20% to 16%, even though 20 more people entered. Compare equivalent weather and trading hours, then measure purchases as well as entries."],
  ["freight", 100, "Hidden freight costs", "Supplier A charges $18 per bag plus $150 freight for 50 bags. Supplier B charges $20 per bag including delivery. Quality and timing match. Which order costs less?", "A costs $1,050 delivered, or $21 per bag. B costs $1,000, saving $50. At 75 bags the offers tie if freight and unit prices stay fixed ($150 ÷ $2 saved per bag). Check the freight tier before changing quantity."],
  ["pilot", 100, "A fair pilot", "Sales at a pilot store rose from $1,000 to $1,300. A similar store without the pilot rose from $1,000 to $1,200 during a festival. What lift might the pilot explain?", "The pilot store gained $300 and the comparison store gained $200. The extra $100 is a rough estimate if their trends would otherwise have matched. Check earlier weeks, local events and the trial cost before expansion."],
  ["capacity", 100, "Alteration capacity", "A tailor has 180 usable minutes before pickup. Four booked hems need 30 minutes each. Two new requests need 40 minutes each. How many can you accept for today?", "One. Existing work takes 120 minutes, leaving 60. Accepting both would exceed capacity by 20 minutes. Confirm a later slot for the second request and keep the remaining 20 minutes for checks."],
  ["allocation", 200, "Last delivery allocation", "North expects 12 sales and has eight bags. South expects ten and has two. You have ten extra bags. Each extra sale contributes $30 at North or $20 at South. Assume demand is fixed for this exercise, all bags match the requested style and delivery costs are equal. How can you maximize expected contribution?", "Send four to North and six to South. The first four cover North’s shortage and contribute $120. Six more sales at South contribute another $120. A fifth bag at North would have no forecast buyer. Recheck reservations before dispatch."]
];

export function wallet(save) {
  let balance = save.xp;
  const owned = new Set();
  const ids = Array.isArray(save.insights) ? save.insights : [];
  for (const [id, cost] of cases) {
    if (ids.includes(id) && balance >= cost) {
      owned.add(id);
      balance -= cost;
    }
  }
  return { owned, balance };
}
