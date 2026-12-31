// Wardrobe purchases stay archived. Only unlocked learning cases reduce spendable XP.
export const cases = [
  ["fit", 30, "Fit room tip", "A shopper rejects two jackets in the same size. What should you ask before bringing a third?", "Ask where movement feels restricted. If the shoulders fit but the sleeves pull, compare sleeve cuts before sizing up."],
  ["stock", 50, "Stockout case", "A shop sold 12 medium tees and 20 small ones. Medium sold out on Tuesday. Which size has stronger demand?", "Sales alone cannot tell us. Compare sales per in-stock day and log requests after stockouts before adjusting the size mix."],
  ["margin", 50, "Markdown math", "A coat costs $60 and sells for $100. After a 20% markdown, how many coats match the gross profit from 10 full-price sales?", "20 coats. Gross profit drops from $40 to $20 per coat. The original $400 requires twice as many sales."],
  ["queue", 100, "Peak-hour decision", "A queue is growing while two associates restock. How can you test whether a second register is worth opening?", "Move one trained associate to checkout for 15 minutes. Compare wait time and abandoned queues with a similar peak period. Check shelf gaps before extending the switch."],
  ["pop-up", 200, "Pop-up planning", "A two-day pop-up costs $600. Each bag sells for $50 and costs $30. You expect 40 sales. What if demand falls by 25%?", "At 40 sales, contribution is $800 and profit is $200. At 30 sales, contribution exactly covers the $600 fee. Negotiate a lower fee or test preorders before committing."]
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
