// Input labels follow the order of the worked expression.
import { income, sum } from "./store.js";
export const extra = [
  ["Gross sales","Units × Ticket price",[50,20],(a,b)=>a*b,"Use prices before reductions and returns.","5-1"],
  ["Net sales","Gross sales − Reductions",[110000,10000],(a,b)=>income(a,b,0,0,0).net,"Include returns and discounts once.","20-1"],
  ["Sales growth","(Current − Previous) ÷ Previous × 100",[120,100],(a,b)=>100*(a-b)/b,"Compare periods of equal length.","21-2","%"],
  ["Gross profit","Net sales − Product cost",[100,45],(a,b)=>income(a,0,b,0,0).profit,"Charge only the cost of units sold.","5-1"],
  ["Operating profit","Gross profit − Running costs",[55,45],(a,b)=>income(a,0,0,0,b).operating,"Include wages in running costs.","20-1"],
  ["Operating margin","Operating profit ÷ Net sales × 100",[10,100],(a,b)=>100*a/b,"A loss gives a negative margin.","20-1","%"],
  ["Markup","(Price − Cost) ÷ Cost × 100",[20,8],(a,b)=>100*(a-b)/b,"Margin uses sales instead of cost.","5-2","%"],
  ["Markdown amount","Original − New price",[80,60],(a,b)=>a-b,"This is the saving per item.","5-2"],
  ["Stock cover","On hand ÷ Weekly demand",[60,12],(a,b)=>a/b,"Check for demand hidden by stockouts.","10-2"," weeks"],
  ["Reorder point","Daily demand × Lead days + Buffer",[4,3,2],(a,b,c)=>Math.ceil(Math.round(a*b*10000)/10000)+c,"Round up to whole units. Check incoming orders first.","10-2"," units"],
  ["Inventory position","On hand + Incoming − Backorders",[22,8,2],(a,b,c)=>a+b-c,"Include confirmed receipts only.","39-3"," units"],
  ["Open-to-buy","Planned receipts − Committed orders",[9000,3000],(a,b)=>a-b,"Keep both amounts on a cost basis.","38-1"],
  ["Sales per labor hour","Net sales ÷ Paid hours",[840,24],(a,b)=>a/b,"Include support hours.","12-1"],
  ["Sales per m²","Net sales ÷ Selling area",[100000,200],(a,b)=>a/b,"Use the same floor definition across locations.","43-1"],
  ["Labor share","Wages ÷ Net sales × 100",[20000,100000],(a,b)=>100*a/b,"Check coverage before cutting hours.","18-2","%"],
  ["CAC","Acquisition spend ÷ New customers",[300,10],(a,b)=>a/b,"Exclude returning customers from this count.","29-2"],
  ["CLV","Contribution × Lifetime orders − CAC",[45,6,30],(a,b,c)=>a*b-c,"Simplified estimate without discounting future amounts.","29-2"],
  ["Retention","Returning original customers ÷ Starting customers × 100",[32,40],(a,b)=>100*a/b,"Exclude new arrivals.","29-1","%"],
  ["ROI","Net gain ÷ Investment × 100",[120,600],(a,b)=>100*a/b,"Subtract the investment once when finding net gain.","36-2","%"],
  ["GMROI","Gross profit ÷ Average inventory cost",[4500,3000],(a,b)=>a/b,"Use gross profit and inventory from the same period.","38-2","×"],
  ["Break-even units","Fixed costs ÷ Unit contribution",[300,15],(a,b)=>Math.ceil(Math.round(a*100)/Math.round(b*100)),"Round up. Nonpositive contribution cannot cover fixed costs.","36-2"," units"],
  ["Forecast error (MAE)","(First absolute miss + Second absolute miss) ÷ 2",[1,5],(a,b)=>sum([a,b])/2,"Ignore the direction of each miss. Lower is better.","41-3"," units"],
  ["Rate gap","Target % − Actual %",[25,20],(a,b)=>a-b,"Enter 25 for 25%. A change from 20% to 25% is five points.","21-2"," pp"]
];

export function evaluate(row,raw) {
  const [title,formula,example,fn,tip,,unit=""] = row;
  if(title==="Break-even units" && /^-?\d{1,8}([.,]\d{1,2})?$/.test(raw[1]) && Number(String(raw[1]).replace(",","."))<=0)
    return {error:"No sales volume covers positive fixed costs when unit contribution is zero or negative."};
  if(raw.length!==example.length || raw.some((v,i)=>!(i===0&&["ROI","Operating margin","CLV","GMROI"].includes(title)?
    /^-?\d{1,8}([.,]\d{1,2})?$/:/^\d{1,8}([.,]\d{1,2})?$/).test(v)))
    return {error:"Enter an amount with up to eight digits and two decimals. Omit thousands separators."};
  const values=raw.map(v=>Number(v.replace(",",".")));
  const [a,b]=values;
  if(["Retention","Markdown amount","Net sales"].includes(title) &&
      (title==="Retention"?a>b:b>a)) return {error:"Check that the part does not exceed the total in this example."};
  if(["Retention","Inventory position","Gross sales","CAC","CLV","Reorder point"].includes(title)){
    const counts={"Gross sales":[0],CAC:[1],CLV:[1],"Reorder point":[2]}[title] || values.map((_,i)=>i);
    if(counts.some(i=>!Number.isInteger(values[i]))) return {error:"Use whole numbers for counts."};
  }
  const n=fn(...values);
  if(!Number.isFinite(n)) return {error:"The denominator must be greater than zero."};
  if(Math.abs(n)>1e12) return {error:"Use a smaller example."};
  const labels=fields(row);
  let steps=formula;
  for(const label of new Set(labels)) steps=steps.replaceAll(label,String(values[labels.indexOf(label)]));
  return {result:n.toLocaleString("en-US",{maximumFractionDigits:2})+unit,formula:steps,tip};
}
export function fields(row) {
  return [...new Set(row[1].replace(/[()]/g,"").split(/ [×÷+−] /).filter(s=>isNaN(Number(s))))];
}
