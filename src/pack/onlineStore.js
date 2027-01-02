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
