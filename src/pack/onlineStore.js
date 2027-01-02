// Fictional one-week estimates. Each order contains one unit.
export const products = [
  {name:"Navy cotton tee", cost:10, prices:[16,22,28], rates:[8,5,2]},
  {name:"Sand denim jacket", cost:34, prices:[40,55,70], rates:[6,4,2]}
];

export function simulate({product, detailed, tier, ads, stock}) {
  const {cost, prices, rates} = products[product];
  const price = prices[tier];
  const visits = 200 + ads * 2;
  const rate = rates[tier] + Number(detailed);
  const demand = Math.floor(visits * rate / 100);
  const sold = Math.min(stock, demand);
  const revenue = sold * price;
  const expenses = sold * (cost + 4);
  return {price, visits, rate, demand, sold, revenue, expenses,
    remaining:stock - sold, missed:demand - sold, tied:(stock - sold) * cost,
    contribution:revenue - expenses - ads};
}

// Demand and returns are fictional. All returns are refunded within the week.
export const season = [
  ["Spring launch", 200, 10],
  ["Payday rush", 320, 15],
  ["Midseason lull", 140, 10],
  ["Holiday gifts", 380, 25]
];

export function trade(history, plan) {
  const [, organic, risk] = season[history.length];
  const product = history[0]?.product ?? plan.product;
  const {prices, rates, cost} = products[product];
  const price = prices[plan.tier];
  const rate = rates[plan.tier] + Number(plan.guide);
  const stock = (history.at(-1)?.closing ?? 0) + plan.buy;
  const paid = plan.channel === "Search" ? plan.ads * 2 : plan.ads * 3;
  const demand = Math.floor((organic * rate + paid * (plan.channel === "Search" ? rate + 2 : Math.max(1,rate - 1))) / 100);
  const sold = Math.min(stock,demand);
  const returned = Math.round(sold * (risk - (plan.guide ? 5 : 0)) / 100);
  const refund = returned * price;
  const net = sold * price - refund;
  const handling = returned * (plan.express ? 3 : 1);
  const closing = stock - sold + (plan.express ? returned : 0);
  const contribution = net - (sold - returned) * cost - sold * 4 - handling - plan.ads;
  return {...plan,product,price,paid,sold,returned,refund,net,closing,contribution,
    pending:plan.express ? 0 : returned, missed:demand-sold};
}

export function score(history) {
  const sum = key => history.reduce((total,w)=>total+w[key],0);
  const units = history.at(-1).closing + sum("pending");
  return {net:sum("net"), contribution:sum("contribution"), refunds:sum("refund"),
    missed:sum("missed"), returned:sum("returned"), sold:sum("sold"),
    tied:units * products[history[0].product].cost};
}
