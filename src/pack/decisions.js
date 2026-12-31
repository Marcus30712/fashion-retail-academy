// Each move models one trading period. Expenses exclude cost of goods sold.
const move = (label, units, fee, guests, team, note, next = [], discount = 0) =>
  ({ label, units, fee, guests, team, note, next, discount });
const shift = (id, title, brief, stock, price, cost, goal, ...options) =>
  ({ id, title, brief, stock, price, cost, goal, options });

export const decisions = [
  shift("rush", "Lunch rush", "Lina has a queue at the shirt counter. A trained colleague can help for $20. How will you cover lunch?", 16, 30, 15, 145,
    move("Bring in relief for $20", 7, 20, 7, 5, "The line clears. Shoppers now need help matching sizes.", [
      move("Guide shoppers through the size rail", 5, 0, 4, -2, "Size guidance converted interest into sales. Prepare size markers before the next rush."),
      move("Send the team to reset displays", 3, 0, -5, 3, "The display is ready, but some shoppers left. Stagger the reset around customer requests.")]),
    move("Use the regular cashier alone", 5, 0, -6, -6, "A line remains and the cashier needs a break.", [
      move("Pay $20 for a late relief shift", 6, 20, 7, 7, "Relief restored service. Compare the units lost before help arrived with the cost of calling earlier."),
      move("Keep a single till through the rush", 4, 0, -6, -5, "The queue grew. Set a queue length that triggers backup before service slips.")])),

  shift("rain", "Raincoat forecast", "Rain is forecast for two days. A front display takes paid setup time. Decide where the coats go.", 14, 70, 40, 260,
    move("Keep coats on the back rail", 3, 0, -3, 3, "Visitors ask for directions. The forecast now predicts heavy rain.", [
      move("Add aisle signs for $10", 7, 10, 6, -1, "Signs helped customers find stock. Check which sizes sold before promoting the remaining coats."),
      move("Move the whole rail during peak traffic for $15", 6, 15, 2, -8, "Moving fixtures used selling time. Schedule heavy changes before opening.")]),
    move("Build a front display for $30", 7, 30, 5, -4, "The display draws a crowd and staff struggle to keep it tidy.", [
      move("Rotate staff between fitting and recovery", 5, 0, 2, 6, "Rotation kept the rail usable. Record how often it needed resetting."),
      move("Leave the display unattended", 4, 0, -7, 5, "Customers lost sight of available sizes. Assign short checks even on a busy day.")])),

  shift("clearance", "Last weekend", "Summer tops leave the floor on Monday. The shop wants at most three left. Any markdown stays in effect until closing.", 18, 40, 20, 190,
    move("Mark down by $10 immediately", 9, 0, 6, -3, "The sale draws crowds. Nine tops remain at $30.", [
      move("Spend $15 on extra folding help", 8, 15, 3, 7, "One top remains. Each sale earns $10 before fees. Test a smaller cut next time.", [], 10),
      move("Let the sale run without help", 6, 0, -4, -4, "The stock goal is met, but the early markdown sacrificed profit. Protect the first full-price window.", [], 10)], 10),
    move("Keep the $40 price until afternoon", 5, 0, 1, 3, "Thirteen tops remain with a final wave of visitors approaching.", [
      move("Keep the full price until close", 5, 0, 1, 1, "Profit holds up, but excess stock remains. Include leftover units in the decision."),
      move("Cut the price by $10 for the final wave", 10, 0, 4, -3, "Early full-price sales protected profit while the late offer moved stock. Check the closing count.", [], 10)])),

  shift("holds", "Pickup promises", "Four pairs of jeans are reserved for later pickup. Opening stock includes them. They are unpaid until collection. Early sales come from unreserved pairs. How will you organize the rail?", 12, 60, 35, 210,
    move("Label and separate the four holds", 4, 0, 4, -2, "All four customers arrive together. The holds are ready.", [
      move("Run a dedicated pickup desk for $10", 6, 10, 5, 5, "Four pickups and two walk-ins completed. Use booked arrivals to schedule the desk."),
      move("Use the regular queue for everyone", 4, 0, -6, -3, "The holds sold, but walk-ins left. Reserve capacity as well as stock.")]),
    move("Block the holds in the system only", 5, 0, 1, 2, "The holds are protected but scattered among several racks.", [
      move("Pay $15 for a runner to gather them", 5, 15, 3, 1, "A runner prevented delays. Compare that fee with separating items before opening."),
      move("Ask the cashier to search between payments", 4, 0, -8, -8, "The cashier became the bottleneck. Stage pickups away from the payment line.")])),

  shift("fit", "Sleeve complaints", "Customers say a jacket feels tight. A second cut is available at the same price and cost. Stock includes both cuts.", 15, 100, 60, 330,
    move("Offer a movement test during fittings", 4, 0, 6, -3, "Shoppers can explain where the sleeves pull. Fittings now take longer.", [
      move("Add a fitting assistant for $25", 6, 25, 4, 6, "Extra service paid for itself. Compare later returns by cut before expanding the trial."),
      move("Continue long fittings with one stylist", 4, 0, -2, -7, "Attention helped individual shoppers but the queue grew. Set appointment lengths.")]),
    move("Show both cuts on one rack", 5, 0, 0, 2, "Customers struggle to tell the cuts apart.", [
      move("Add a fit comparison card for $10", 5, 10, 5, 2, "Clear labels supported self-selection. Validate the result with fit-related return reasons."),
      move("Restock both cuts without labels", 3, 0, -5, -3, "More options added confusion. Explain one practical difference between cuts.")])),

  shift("training", "First shift", "A new associate is learning the scarf counter. A supervisor must verify each transaction.", 20, 25, 10, 165,
    move("Schedule guided practice for $15", 4, 15, 2, 5, "The associate knows the routine. A group arrives.", [
      move("Let the trainee lead with supervisor checks", 9, 0, 3, 4, "Practice improved throughput. Keep checks in place until formal sign-off."),
      move("Have the supervisor take over all sales", 7, 0, 1, -6, "The trainee lost practice time. Assign one supervised step during busy periods.")]),
    move("Have the trainee observe the supervisor", 7, 0, 4, 0, "The supervisor has served everyone but needs relief.", [
      move("Bring a second supervisor for $20", 6, 20, 2, 5, "Backup met the immediate goal. Schedule a hands-on session for the trainee."),
      move("Keep the same supervisor on every task", 5, 0, -6, -7, "Profit met the target but the team score fell below 75. Rotate duties before fatigue builds.")])),

  shift("online", "One stock pool", "Online and in-store shoppers share one bag inventory. The team can reconcile counts early or at midday.", 13, 80, 45, 300,
    move("Wait for the midday count", 6, 0, 2, 2, "Two shelf locations disagree. New online orders are waiting for confirmation.", [
      move("Pause promises and pay $15 for a recount", 4, 15, 2, 0, "A verified count protected commitments. Review the location mismatch before reopening all channels."),
      move("Accept requests without promising a time", 3, 0, -6, -5, "Unresolved requests cost sales. Assign an owner and a clear update deadline.")]),
    move("Reconcile before opening for $20", 5, 20, 4, 2, "Stock is accurate. A courier arrives during the fitting rush.", [
      move("Assign a runner for $10", 6, 10, 4, 4, "The runner kept fulfillment moving. Match staffing to the next courier window."),
      move("Ask the fitting host to pack orders", 4, 0, -7, -5, "Packing delayed fittings. Separate time-sensitive handoffs from customer appointments.")])),

  shift("event", "Styling evening", "A boutique is hosting a dress preview. Invitations can be timed or open to everyone.", 12, 120, 70, 390,
    move("Invite everyone at opening", 6, 0, -5, -4, "Demand is strong but the fitting rooms are full.", [
      move("Offer timed return slots", 4, 0, 6, 5, "Return slots eased pressure. Track how many shoppers actually come back."),
      move("Keep a single waiting list without estimates", 3, 0, -4, -4, "Shoppers lacked a clear wait time. Give a realistic estimate and an alternative.")]),
    move("Schedule timed arrivals for $25", 4, 25, 6, 4, "Several booked guests cancel. There is room for walk-ins.", [
      move("Keep all canceled slots empty", 3, 0, 2, 3, "Comfort stayed high but capacity went unused. Release confirmed cancellations promptly."),
      move("Invite waiting shoppers into released slots", 5, 0, 3, -2, "You recovered unused time. Confirm cancellations before reallocating a slot.")])),

  shift("delivery", "Late shipment", "Ten sweaters are on hand. A delayed delivery will arrive tomorrow. Today’s customers need gifts now.", 10, 55, 30, 185,
    move("Update the display for $5 to show available sizes", 5, 5, 4, 1, "A group wants three matching gifts. Five sweaters remain.", [
      move("Verify matching sizes and wrap them for $5", 3, 5, 5, 1, "Confirmed sizes secured the group sale. Include wrapping costs in the result."),
      move("Direct the group to tomorrow’s shipment", 2, 0, -7, 2, "Other shoppers bought two, but the group needed gifts today. Check current stock first.")]),
    move("Keep the full range on display", 4, 0, -4, -3, "Staff keep answering questions about unavailable sizes.", [
      move("Add availability signs for $10", 4, 10, 6, 4, "Signs reduced repeated questions. Update them as the last sizes sell."),
      move("Continue individual stock searches", 3, 0, -3, -6, "Repeated searches took staff away from selling. Share one verified size list.")])),

  shift("final", "Closing challenge", "A travel shop must keep at least four backpacks for tomorrow’s launch. A tour group is arriving.", 16, 75, 40, 350,
    move("Set four aside before the group arrives", 6, 0, 3, 2, "Six more are available today. The tour leaves in 20 minutes.", [
      move("Add a checkout helper for $25", 6, 25, 5, 3, "The group finished on time and tomorrow’s stock is safe. Check both commitments before closing."),
      move("Use a single checkout", 3, 0, -6, -6, "Some customers missed the departure deadline. Estimate checkout capacity before accepting the group.")]),
    move("Keep all units available for now", 9, 0, 4, -3, "Seven remain. Another five shoppers ask to buy.", [
      move("Sell all five", 5, 0, 3, -3, "Today’s gain leaves a launch shortage. Protect tomorrow’s minimum when accepting new sales."),
      move("Limit sales to three and offer callbacks", 3, 0, -2, 4, "You protected four launch units. Record callback permission and avoid promising a delivery date.")]))
];

export function evaluate(s, picks) {
  const state = { sales: 0, profit: 0, stock: s.stock, guests: 75, team: 75, log: [], goals: [] };
  let options = s.options;
  for (const pick of picks) {
    if (pick !== 0 && pick !== 1 || !options.length) break;
    const m = options[pick];
    state.sales += m.units * (s.price - m.discount);
    state.profit += m.units * (s.price - m.discount - s.cost) - m.fee;
    state.stock -= m.units;
    state.guests += m.guests;
    state.team += m.team;
    state.log.push(m);
    options = m.next;
  }
  state.options = options;
  state.goals = [
    ["Profit ≥ $" + s.goal, state.profit >= s.goal, "Compare extra contribution with the fees paid."],
    ["Customers ≥ 75", state.guests >= 75, "Check waits and promises before adding demand."],
    ["Team ≥ 75", state.team >= 75, "Redistribute tasks before the next peak."]
  ];
  if (s.id === "clearance") state.goals.push(["Stock ≤ 3", state.stock <= 3, "Plan when to release the markdown."]);
  if (s.id === "final") state.goals.push(["Stock ≥ 4", state.stock >= 4, "Reserve tomorrow’s minimum first."]);
  return state;
}

export function history(save) {
  const result = {};
  for (const s of decisions) {
    const picks = save.decisionRuns?.[s.id];
    if (Array.isArray(picks) && picks.length <= 2 && picks.every(n => n === 0 || n === 1)) result[s.id] = picks;
  }
  return result;
}
