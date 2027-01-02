// Original Thread Lane exercises. Each group has five activities.
export const commerceDrills = [
  ["ctr","Click-through rate","%","A Tide tee ad receives 320 clicks from 16,000 impressions. What is its click-through rate (CTR)?",
    "Clicks ÷ impressions × 100",320/16000*100,"320 ÷ 16,000 × 100","Each display creates a click opportunity.","320 clicks across 16,000 displays give a fraction of 0.02.","Two clicks per hundred impressions tell us about response. Check purchases separately."],
  ["cpc","Cost per click","$","Lina spends $144 for 240 clicks. Find average cost per click (CPC).",
    "Spend ÷ clicks",144/240,"144 ÷ 240","Spread the spend over recorded clicks.","Convert $144 to 14,400 cents. Divide by 240 to get 60 cents.","Compare similar audiences before moving the budget."],
  ["cvr","Session conversion","%","Among 800 sessions, 32 included purchases. Those sessions produced 36 orders. What percentage of sessions converted?",
    "Purchasing sessions ÷ sessions × 100",32/800*100,"32 ÷ 800 × 100","Count each buying session once.","Use 32 as the numerator. Dividing both counts by eight gives 4 in 100.","Multiple orders in one session still represent one converting visit."],
  ["cpa","Cost per paid order","$","A $225 campaign gets credit for 30 paid orders from 25 shoppers. The target action is a paid order. Find cost per action (CPA).",
    "Ad spend ÷ credited orders",225/30,"225 ÷ 30","Use the action named in the brief.","Thirty orders at $7 account for $210. Split the remaining $15 across 30.","This is the cost per order. At least one shopper placed multiple orders."],
  ["cac","Customer acquisition cost","$","Ads cost $240 and creator fees cost $60. These are all acquisition costs. Of 40 buyers, 25 are new. Find customer acquisition cost (CAC).",
    "Acquisition costs ÷ new customers",(240+60)/25,"(240 + 60) ÷ 25","Include both acquisition expenses.","The total is $300. Divide by the 25 first-time buyers.","Compare this cost with expected contribution from a new buyer."],
  ["aov","Average order value","$","A drop generates $1,380 in merchandise sales before $180 of discounts across 24 paid orders. Exclude $96 delivery receipts. Find average order value (AOV) after discounts.",
    "Discounted merchandise sales ÷ orders",(1380-180)/24,"(1,380 − 180) ÷ 24","Use only merchandise after discounts.","The eligible amount is $1,200 for 24 orders.","Use the same revenue definition when comparing drops."],
  ["roas","Return on ad spend","×","A $150 campaign receives credit for $675 in sales. Enter return on ad spend (ROAS) as a multiple, not a percentage.",
    "Credited revenue ÷ ad spend",675/150,"675 ÷ 150","Count dollars of revenue per advertising dollar.","Four times $150 is $600. The remaining $75 is half of $150.","Costs and returns can absorb the apparent gain."],
  ["contribution","Contribution after ads","$","Credited sales are $675. Goods cost $360, delivery costs $90 and ads cost $150. What remains before fixed costs?",
    "Sales − goods − delivery − ads",675-360-90-150,"675 − 360 − 90 − 150","Deduct each listed cost once.","Goods and delivery leave $225. Now pay for the ads.","This contribution still needs to cover fixed costs."],
  ["fees","Marketplace payout","$","A marketplace takes 12% of $250 merchandise sales plus $5 processing. What payout remains?",
    "Sales × (1 − fee rate) − fixed fee",250*.88-5,"250 × 0.88 − 5","Keep the percentage fee separate from processing.","Twelve percent of $250 is $30. Deduct both charges.","The payout still includes the amount needed to pay for stock."],
  ["freight","Free shipping threshold","orders","Lina will cover $6 shipping on each of 20 existing orders. Each additional order leaves $16 after shipping. How many additional whole orders cover the subsidy?",
    "Round up (existing orders × subsidy ÷ extra contribution)",Math.ceil(20*6/16),"Round up (120 ÷ 16)","An order cannot be split for this target.","Seven additional orders earn $112 against $120 required. Check the next whole order.","Eight extra orders cover the existing subsidy with $8 to spare."],
  ["abandon","Cart abandonment","%","Of 250 sessions with a cart, 85 completed checkout in that session. What share abandoned their carts?",
    "Unfinished cart sessions ÷ cart sessions × 100",(250-85)/250*100,"(250 − 85) ÷ 250 × 100","Find the sessions without a purchase.","Subtract 85 to get 165 unfinished sessions. Divide by 250.","Later purchases fall outside this same-session measure."],
  ["returns","Size-specific return rate","%","After the full return window, 12 of 80 delivered medium tees came back. Another 20 mediums were cancelled before shipment. What share of delivered mediums returned?",
    "Returned units ÷ delivered units × 100",12/80*100,"12 ÷ 80 × 100","Match the same size and delivery cohort.","The 20 cancellations never reached shoppers. Use 80 delivered units.","Compare sizes with equal follow-up time before changing the fit guide."],
  ["repeat","Repeat purchase rate","%","Of 60 first buyers, 18 placed 24 further orders within 30 days. Everyone had 30 days of follow-up. What share returned to buy?",
    "Repeat buyers ÷ original buyers × 100",18/60*100,"18 ÷ 60 × 100","Count people once each.","Eighteen people returned. Divide 18 by 60 and convert to percent.","A small group of frequent buyers can generate many repeat orders."],
  ["pickup","Pooled pickup rate","%","North prepared 18 of 20 pickups on time and South prepared 42 of 60. What is the combined on-time percentage?",
    "Total timely orders ÷ all eligible orders × 100",(18+42)/(20+60)*100,"60 ÷ 80 × 100","Combine orders before computing a percentage.","Add 18 and 42, then add 20 and 60. South handled three times the volume.","A simple average would give the smaller branch too much weight."],
  ["value","Three-order value","$","A shopper may place three orders with $14 contribution each before acquisition. Acquisition costs $10 once. Estimate contribution after acquisition.",
    "Orders × contribution per order − acquisition cost",3*14-10,"3 × 14 − 10","Apply the acquisition charge once per customer.","Three orders yield $42 before the one-time cost.","This is a scenario. Check observed repeat behavior before budgeting."]
].map(([id,title,unit,question,formula,answer,steps,hint,work,meaning]) =>
  ({id,title,unit,question,formula,answer,steps,hint,work,meaning}));

export const commerceCases = [
  ["traffic","Traffic without sales","Tide visits doubled from 500 to 1,000. Purchasing sessions stayed at 20. What should Lina investigate before buying more traffic?",1,
    ["Increase spend to recover the previous conversion rate","More visits could magnify an unresolved checkout or audience problem."],
    ["Compare traffic sources and checkout steps across weeks","Conversion fell from 4% to 2%. Check where the added visits drop out before changing spend."],
    ["Lower all prices before checking the checkout flow","The counts show a change in behavior without identifying its cause."]],
  ["fit","The medium return spike","Over equal return windows, 12 of 60 medium tees and 10 of 100 large tees came back. Several medium buyers mention tight sleeves. What next?",0,
    ["Measure medium sleeves against the chart and inspect return reasons","Medium returns reach 20%. Check the batch and correct any verified mismatch before reordering."],
    ["Focus on large because ten units came back","Large has a 10% return rate, half the medium rate."],
    ["Relabel mediums based on the first three complaints","Changing labels without measurements can create new fit errors."]],
  ["shipping","The cost of free delivery","A trial costs $120 in shipping subsidies on existing orders. Six extra orders contribute $16 each after shipping. Only expand if the trial covers the subsidy.",2,
    ["Expand because the six new orders generated sales","Order growth still leaves the added shipping cost uncovered."],
    ["Subtract shipping again from each $16","The $16 already accounts for shipping on new orders. A second deduction understates contribution."],
    ["Revise the offer and retest","Six orders add $96, leaving a $24 gap. Test a basket minimum and track incremental orders."]],
  ["ads","Strong ads, weak contribution","A campaign reports $800 in sales on $200 ad spend. Other variable costs total $640. Should Lina increase the budget?",2,
    ["Increase the budget based on 4× ROAS alone","Revenue multiples ignore the cost of supplying each order."],
    ["Report the $160 left after variable costs as profit","That amount is available before the ad bill. Paying the bill reverses the result."],
    ["Hold spending and inspect costs and incremental sales","After $640 and $200 in costs the campaign is $40 short. Check whether credited orders would have happened anyway."]],
  ["hold","Two requests for the last tee","North has one navy medium. Jo has an accepted web hold. A walk-in shopper sees the same tee and a screen still shows one available.",0,
    ["Protect the hold and verify an alternative branch","Reconcile the stale count. Offer another location only after checking the exact variant and asking the shopper."],
    ["Sell it and cancel Jo later","Breaking a confirmed hold risks a failed pickup."],
    ["Show the walk-in shopper the other buyer’s confirmation","Sharing another buyer’s details creates an unnecessary privacy risk."]],
  ["creator","A creator’s post goes viral","Lina has 60 sellable jackets but only 35 packing slots before cutoff. Forty shoppers want same-day dispatch. No extra capacity is available.",1,
    ["Accept all 40 same-day orders against available stock","Physical stock cannot create five more packing slots."],
    ["Limit same-day promises to 35 and show later dates for the rest","Five orders need a later slot. State that timing before customers commit."],
    ["Mark all 40 dispatched when printing the labels","Premature confirmations hide the delay and mislead customers."]],
  ["color","Navy looks black","Three buyers say the navy jacket looks black online. The supplier lists navy. What should the team do before changing the color label?",0,
    ["Match the physical sample to its SKU and review the listing under neutral light","Check both mapping and photography. Replace any misleading image and help affected shoppers under store policy."],
    ["Change the listing to black based on the three reports","A lighting issue could leave the new label inaccurate."],
    ["Close the reports as normal differences between screens","Screen variation is possible, but several reports warrant checking the source image."]],
  ["cart","A surprise delivery fee","Of 100 checkout starts, 40 stop where shipping first appears. Two testers say the fee surprised them. How should Lina evaluate earlier disclosure?",2,
    ["Cut prices and redesign the cart together","Several simultaneous changes obscure which change mattered."],
    ["Assume all 40 left because of the fee","Two interviews suggest a hypothesis. Other friction may explain some departures."],
    ["Randomly test earlier fee disclosure while keeping prices fixed","Compare checkout completion over the same window and monitor contribution. The single change makes interpretation easier."]],
  ["price","Marketplace versus website","The brand site lists a tee at $40 with $3 processing. A marketplace lists it at $38 with a 15% fee. A shopper asks for the lower price on the site.",1,
    ["Offer the marketplace price immediately to keep the sale","An unsupported promise can conflict with the published offer."],
    ["Explain channel terms and verify price-match eligibility","The site keeps $37 and the marketplace keeps $32.30 before other costs. Check the published policy before promising a match."],
    ["Claim the marketplace pays the shop $38","Its $5.70 fee reduces the payout even though the buyer sees $38."]],
  ["clearance","End-of-season clearance","Lina has 30 scarves. Plan A sells 20 at $12 contribution each. Plan B sells 28 at $9 each. Leftovers cost $2 each to store. Maximize expected contribution after storage.",0,
    ["Choose B and monitor actual demand","B earns $252 less $4 storage, leaving $248 versus $220 for A. Revisit if the volume forecast weakens."],
    ["Choose A for its higher unit contribution","A earns $240 less $20 storage, leaving $220. Volume and leftovers also matter."],
    ["Project a complete sellout at either price","That would erase the forecast differences and ignore the storage cost."]]
].map(([id,title,brief,answer,...options]) => ({id,title,brief,answer,options}));

export function commerceDone(save, key, activities) {
  const ids = new Set(Array.isArray(save[key]) ? save[key] : []);
  return activities.filter(a => ids.has(a.id)).map(a => a.id);
}

export const commerceMath = {
  title: "E-Commerce Math", key: "commerceMath", drills: commerceDrills,
  groups: ["Acquisition", "Order economics", "Retention & operations"],
  solved: save => commerceDone(save, "commerceMath", commerceDrills)
};
export const commerceStudies = {
  title: "E-Commerce Cases", key: "commerceCases", studies: commerceCases,
  topics: ["Sales & stock", "Service & strategy"],
  completedCases: save => commerceDone(save, "commerceCases", commerceCases)
};
