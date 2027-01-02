// A reservation ID represents one claim. A completed claim cannot be reopened.
export function lastUnit(events) {
  let held = "", sold = "", released = 0;
  const closed = new Set();
  const log = [];
  for (const [action,id] of events) {
    let result = "Ignored";
    if (action==="hold" && !closed.has(id)) {
      if (sold || held) result = "Unavailable";
      else { held=id; result="Reserved"; }
    } else if (held && held===id && ["cancel","ship"].includes(action)) {
      closed.add(id);
      held="";
      if (action==="ship") { sold=id; result="Fulfilled"; }
      else { released++; result="Released"; }
    }
    log.push(id+" · "+action+" · "+result);
  }
  return {held,sold,released,free:held||sold?0:1,log};
}

export function projection(incoming,damaged,events) {
  const {held,sold} = lastUnit(events);
  // Seven units include the one contested unit and two other confirmed holds.
  const free=7-Number(!!sold)-Number(!!held)-2-damaged;
  const projected=free+incoming;
  return {free, projected, order:projected<=4 ? 8-projected : 0};
}

// Week two replenishment is placed after week one and arrives before week two.
// Returns arrive after both selling periods. Closing recovery is an estimate only.
export function seasonPlan(buy, refill, recovery, price) {
  const first=Math.min(buy,6);
  const delivery=refill ? Math.max(0,6-(buy-first)) : 0;
  const second=Math.min(8,buy-first+delivery);
  const sold=first+second;
  const returns=1;
  const closing=buy+delivery-sold+returns;
  const gross=sold*price, refunds=returns*price;
  const net=gross-refunds, cost=(sold-returns)*12;
  const charges=sold*2+delivery*3;
  const contribution=net-cost-charges;
  const profit=contribution-45;
  return {first,second,delivery,sold,closing,gross,refunds,net,cost,charges,contribution,profit,
    missed:14-sold, lost:(14-sold)*(price-12-2), inventory:closing*12,
    outlook:profit+closing*(recovery-12)};
}

export const baseline=seasonPlan(10,false,5,30);

export function compare(plan) {
  return [plan.sold-baseline.sold,plan.contribution-baseline.contribution,
    (8-plan.second)-(8-baseline.second)];
}
