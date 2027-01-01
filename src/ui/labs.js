import { el, mount } from "./dom.js";

const btn = (text, onclick) => el("button", {type:"button", class:"btn ghost", onclick}, text);
const line = (...parts) => el("div", {class:"lab-line"}, parts);
const cell = (label, value) => el("div", {class:"lab-cell"}, el("small",null,label), el("strong",null,value));
const pct = (n,d) => d ? +(100*n/d).toFixed(1) + "%" : "N/A";
const meter = (n,d) => el("div",{class:"lab-track","aria-hidden":"true"},
  el("div",{style:{width:pct(n,d)}}));

// Keep the controls mounted so a change does not move keyboard or touch focus.
function compare(labels, render) {
  const output = el("div",{role:"status"});
  let current = 0;
  const buttons = labels.map((label,i)=>btn(label,()=>select(i === current ? 0 : i)));
  function select(index) {
    current = index;
    buttons.forEach((button,i)=>button.setAttribute("aria-pressed",String(i === index)));
    mount(output,render(index));
  }
  select(0);
  return [el("div",{class:"lab"},line(buttons),output)];
}

function supply() {
  return compare(["On time","Late fabric","Split shipment"], i=>{
    const stages = [
      ["Fabric mill",i===1?"2 days late":"On time"],
      ["Factory",i===1?"Waiting for cloth":"24 shirts sewn"],
      ["Distribution center",["24 shipped","Waiting for shirts","16 shipped · 8 held"][i]],
      ["Store",["24 ready","0 ready","16 ready"][i]]
    ];
    return [el("ol",{class:"lab-flow"},stages.map(([name,value],n)=>
      el("li",{class:(i===1 && n===0 || i===2 && n===2)?"lab-alert":""},
        el("strong",null,name),value))),
      el("p",null,["All 24 shirts arrived for launch. Each handoff passed the full order to the next team.",
        "The factory cannot start. Ask the mill for a new date before promising a launch date.",
        "The factory finished all 24, but only 16 reached the shop. Trace the other eight at the distribution center."][i])];
  });
}

function textiles() {
  return compare(["Woven","Knit","Seam"],i=>{
    const svg = document.createElementNS("http://www.w3.org/2000/svg","svg");
    svg.setAttribute("viewBox","0 0 240 108");
    svg.setAttribute("aria-hidden","true");
    function stroke(d,color,width) {
      const path = document.createElementNS(svg.namespaceURI,"path");
      for (const [k,v] of Object.entries({d,stroke:color,"stroke-width":width,fill:"none","stroke-linecap":"round"}))
        path.setAttribute(k,v);
      svg.append(path);
    }
    const teal="#29645e", gold="#ca804b";
    if (!i) {
      for(let x=0;x<12;x++) stroke("M"+(10+x*20)+" 0v108",teal,12);
      for(let y=0;y<5;y++) {
        stroke("M0 "+(14+y*20)+"h240",gold,12);
        for(let x=y%2;x<12;x+=2) stroke("M"+(10+x*20)+" "+(6+y*20)+"v16",teal,12);
      }
    } else if (i===1) {
      for(let y=0;y<5;y++) stroke("M0 "+(y*22+16)+" "+"c26 0 -6 -30 15 -30 s-11 30 15 30 ".repeat(8),y%2?gold:teal,6);
    } else {
      stroke("M0 25h240",teal,54);
      stroke("M0 83h240",gold,54);
      for(let x=8;x<240;x+=16) if(x!==120 && x!==136) stroke("M"+x+" 44l8 20","#fcf6e6",4);
    }
    return [svg,el("p",null,["Two sets of yarn cross over and under. Cotton can be woven into a crisp shirt. Check the label to confirm the fiber.",
      "Loops link together. Cotton can also be knitted into a T-shirt. A gentle stretch can help you compare how the two fabrics move.",
      "Stitches join two pieces. Notice the gap near the middle. Set this sample aside and check the stitching before offering it."][i])];
  });
}

function floor() {
  return compare(["Center rail","Wall display","Outfit display"],i=>{
    const cells = ["Jeans","Checkout","Tops","Denim",i?"↑":"Rail",["Shirts","Shirts","Look 01"][i],"Fitting","Entry","Bags"];
    return [el("div",{class:"lab-map"},cells.map((label,n)=>el("b",
      {class:n===4&&!i?"lab-alert":[1,4,7].includes(n)?"lab-route":""},label))),
      el("p",null,["The rail blocks the direct path from entry to checkout. Move it before adding more products.",
        "The middle aisle is clear. Try grouping a shirt with jeans and a bag on the right wall.",
        "Look 01 shows a complete outfit without blocking the aisle. Give each piece its own price and show where to find sizes."][i])];
  });
}

function price() {
  return compare(["Full price","20% off","50% off"],i=>{
    const sale=[20,16,10][i], profit=sale-10;
    return [line(cell("Price","$"+sale),cell("Cost","$10"),cell("Gross profit","$"+profit)),
      meter(profit,sale),el("strong",null,"Gross margin · "+pct(profit,sale)),
      el("p",null,"$"+sale+" − $10 = $"+profit+". Divide $"+profit+" by the selling price for margin. Divide by the $10 cost for markup ("+pct(profit,10)+")."),
      el("small",null,profit?"The bar shows the share of each sale left before operating expenses.":"The price covers only the shirt. Nothing remains for rent or wages.")];
  });
}

function stock() {
  let qty=8;
  const output=el("div",{role:"status"});
  function change(delta) {
    const next = delta===0?8:qty+delta;
    const valid = next>=0 && next<=16;
    const message = !valid ? (next<0?"No stock left to sell.":"This shelf holds 16. Make room for the full delivery.")
      : !delta?"Start with eight shirts. Each square represents one shirt.":qty+(delta>0?" + 4 received":" − 1 sold")+" = "+next+" on hand.";
    if(valid) qty=next;
    mount(output,el("strong",null,qty+" / 16 on hand"),
      el("div",{class:"lab-stock","aria-hidden":"true"},Array.from({length:16},(_,j)=>el("i",{class:j<qty?"filled":""}))),
      el("p",null,message),el("small",null,qty<=4?"At or below four. Check incoming orders before reordering.":"Reorder point · 4 shirts"));
  }
  change(0);
  return [el("div",{class:"lab"},output,line(btn("Receive 4",()=>change(4)),btn("Sell 1",()=>change(-1)),btn("Reset",()=>change(0))))];
}

function kpis() {
  return compare(["Opening","Busy hour","More items"],i=>{
    const visits=[0,50,50][i], orders=i?10:0, units=[0,15,20][i], sales=units*20;
    return [line(cell("Visits",visits),cell("Purchases",orders),cell("Items",units)),
      el("strong",null,"Sales · $"+sales),meter(sales,400),
      el("small",null,"$20 per item · $400 sales target"),
      el("p",null,"Conversion · "+pct(orders,visits)),
      el("p",null,"Items per purchase · "+(orders?units/orders:"N/A")),
      el("p",null,"Average ticket · "+(orders?"$"+sales/orders:"N/A")),
      el("small",null,["No visitors yet. Rates need a nonzero denominator. Choose Busy hour to open the shop.",
        "Ten of 50 visits led to a purchase. Each buyer paid once. What changes if those buyers add five items?",
        "Five extra items add $100. Average ticket rises from $30 to $40. Conversion stays at 20% because the same ten visits led to a purchase."][i])];
  });
}

function channels() {
  return compare(["Wholesale","Direct","Partners"],i=>{
    const route=[
      [["Factory","Makes the shirt"],["Brand","Sells stock to a shop"],["Retailer","Buys for $12 and sells for $30"]],
      [["Factory","Makes the shirt"],["Brand","Sells for $30 on its own site"]],
      [["Factory","Makes the shirt"],["Brand","Lists the shirt for $30"],["Marketplace","Hosts checkout for a $3 fee"]]
    ][i];
    return [el("ol",{class:"lab-flow"},[...route,["Shopper","Pays $30"]].map(([role,action])=>
      el("li",null,el("strong",null,role),action))),
      el("strong",null,"Brand receives · $"+[12,30,27][i]),
      el("small",null,["The retailer keeps an $18 gross spread before shop expenses. The brand still pays the factory.",
        "The brand handles orders and returns. Higher receipts do not guarantee more profit.",
        "Here the brand remains the seller. The platform passes on $30 minus its $3 fee."][i]),
      el("small",null,"Illustrative channels before production and delivery costs. Follow the shirt down and payments back up.")];
  });
}

function timeline() {
  return compare(["On time","Late start","Late truck"],i=>{
    const start=i===1?1:0, arrival=start+2+Number(i===2);
    const days=["Mon","Tue","Wed","Thu","Fri"];
    return [el("div",{class:"shirt-week"},days.map((day,n)=>{
      const action=n<start?"Waiting for fabric":n<start+2?"Cut and sew":n<arrival?"Waiting for truck":
        n===arrival?"Transport":n===arrival+1?"Receive and check":"On sale";
      return el("div",{class:action.startsWith("Waiting")?"lab-alert":""},el("b",null,day),action);
    })),el("strong",null,"Release · "+days[arrival+1]+" close"),
    el("small",null,["Sewing starts Monday. Each stage starts the next working morning. Check the cartons before releasing stock.",
      "Fabric arrives Tuesday morning. Both sewing days and the truck booking move forward by one day.",
      "The shirts are ready Tuesday evening but miss Wednesday’s truck. Transport moves to Thursday."][i])];
  });
}

function displayZone() {
  return compare(["Window","Aisle","Side bay"],i=>{
    const slots=["Till","↑","Sizes","Denim","↑","Bay","Window","Entry","Mirror"];
    const target=[6,4,5][i];
    slots[target]="New look";
    return [el("div",{class:"lab-map"},slots.map((label,n)=>el("b",
      {class:n===target?"lab-alert":[1,4,7].includes(n)?"lab-route":""},label))),
      el("strong",null,["Visible from outside","Path blocked","Clear route · sizes nearby"][i]),
      el("p",null,["A window attracts attention, but the matching sizes are across the store. Try moving the outfit closer.",
        "The outfit catches the eye but interrupts the route to the till. Keep this aisle open.",
        "The side bay pairs the outfit with nearby sizes. Show each price and check that people can reach the rail."][i])];
  });
}

function earnings() {
  return compare(["10 sales","15 sales","5 sales"],i=>{
    const units=[10,15,5][i], net=units*20, gross=net-units*8, operating=gross-90;
    return [line(cell("Visits",50),cell("Conversion",pct(units,50))),
      ...[["Net sales",net],["Gross profit",gross],["Operating result",operating]].flatMap(([name,n])=>[
        el("strong",null,name+" · "+(n<0?"−":"")+"$"+Math.abs(n)),
        el("div",{class:n<0?"loss-bar":""},meter(Math.abs(n),300))]),
      el("small",null,"Bar length shows magnitude on a $300 scale. One $20 shirt per buying visit, no returns."),
      el("p",null,"Deduct $"+units*8+" for shirts sold, then $90 in fixed expenses. "+
        (operating<0?"Gross profit falls short by $"+(-operating)+".":"Operating margin · "+pct(operating,net)))];
  });
}

function season() {
  return compare(["Launch","Peak","Clearance"],i=>{
    const opening=[40,32,12][i], received=[0,10,0][i], sold=[8,30,9][i], left=opening+received-sold;
    return [el("strong",null,"Seasonal jackets · "+[1,2,3][i]+" / 3"),
      line(cell("Opening",opening),cell("In","+"+received),cell("Sold","−"+sold)),
      el("div",{class:"lab-stock","aria-hidden":"true"},Array.from({length:48},(_,j)=>el("i",{class:j<left?"filled":""}))),
      el("b",null,left+" left · 48 spaces"),
      el("p",null,["Eight jackets sold. Carry the remaining 32 into peak season.",
        "Ten more arrive before the rush. Without them, selling 30 would leave just two jackets.",
        "A markdown helps move nine of the last 12. Compare transfer costs with a further discount on the final three."][i])];
  });
}

export const labs = [
  ["foundations","2-2","Who earns what?","present","Follow a $30 shirt through three ways of selling.",channels],
  ["strategy","39-1","From sewing to sale","busy","Can the store release the shirts by Thursday evening?",timeline],
  ["affordable","11-1","Place the new look","think","Move the display near sizes and keep the path to checkout open.",displayZone],
  ["management","20-1","From visits to profit","notes","What happens when more visitors buy a shirt?",earnings],
  ["affordable","10-3","A jacket through the season","tag","How many jackets carry over to the next stage?",season],
  ["foundations","2-1","Trace a delivery","busy","Where can a shipment of 24 shirts get delayed?",supply],
  ["foundations","3-2","Inspect fabric construction","measure","Compare cotton fabrics and spot a missed stitch.",textiles],
  ["affordable","11-2","Plan the sales floor","present","Can shoppers see the outfit and reach checkout?",floor],
  ["foundations","5-2","Test a markdown","tag","What happens to margin if a $20 shirt costs $10?",price],
  ["affordable","10-1","Run the stockroom","notes","Receive and sell shirts. Watch the reorder point.",stock],
  ["foundations","5-3","Read a sales dashboard","think","Can sales rise without a change in conversion?",kpis]
];
