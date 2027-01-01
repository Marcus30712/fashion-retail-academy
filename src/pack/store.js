// USD. The model uses dollars and cents for posted weekly totals.
export function income(gross, reductions, cost, wages, overhead) {
  const net = gross - reductions;
  const profit = net - cost;
  const operating = profit - wages - overhead;
  return {gross,reductions,net,cost,profit,wages,overhead,operating,
    margin:net>0?100*operating/net:null};
}

export const goods = [
  ["Basic T-shirt",20,8,100],["Denim jeans",60,25,60],["Cotton shirt",45,18,50],
  ["Knit sweater",70,30,40],["Tailored jacket",120,55,30],["Summer dress",80,32,40],
  ["Sneakers",90,40,30],["Crossbody bag",50,20,25]
];
export const staff = [
  ["Alex","Duty lead",22],["Mia","Sales lead",18],["Noah","Sales",15],
  ["Emma","Checkout",15],["Leo","Receiving",16],["Ava","Displays",18],["Sam","Support",14]
];
export const sum = list => list.reduce((a,b)=>a+b,0);
export const buyCost = counts => sum(counts.map((q,i)=>q*goods[i][2]));
export const labor = hours => sum(hours.map((h,i)=>h*staff[i][2]));
export const prices = [0.9,1,1.2];
export const demand = (week,price) => goods.map((g,i)=>Math.round(g[3]*
  [1.12,1.30,1.16,1.36][week]*[1.15,1,.9][price]*(week===2 && i===1?1.35:1)));

// Each card gives two possible responses. Effects apply once per week.
export const events = [
  [
    ["A carton seal is broken.","Recount before posting","Accept without checking",0,"control"],
    ["The team is new.","Coach the opening shift","Skip the walkthrough",0,"team"],
    ["Two stores report different counts.","Average the numbers","Reconcile the transfers",1,"control"],
    ["A customer needs step-free access.","Clear the route","Leave boxes in the aisle",0,"safety"],
    ["The window has no prices.","Wait for complaints","Label each item",1,"guest"]
  ],[
    ["Weekend queues grow.","Move a trained cashier to peak","Leave one till open",0,"guest"],
    ["A promotion has exclusions.","Explain at checkout only","Mark exclusions on signs",1,"guest"],
    ["A new colleague needs help.","Assign a mentor","Leave them alone",0,"team"],
    ["A return has no receipt.","Promise cash immediately","Check the exception policy",1,"control"],
    ["A rack blocks the emergency exit.","Keep trading around it","Clear it immediately",1,"safety"]
  ],[
    ["Denim demand spikes.","Check sizes before transfer","Promise every size",0,"guest"],
    ["A staff member calls in sick.","Cancel mandatory breaks","Arrange qualified relief",1,"safety"],
    ["A refund appears twice.","Reconcile both entries","Delete one without review",0,"control"],
    ["A guest disputes a price.","Dismiss the concern","Check the posted price",1,"guest"],
    ["The stock team is overloaded.","Share work after checkout slows","Add another deadline",0,"team"]
  ],[
    ["A slow line ties up cash.","Review margin before discounting","Discount everything",0,"control"],
    ["A VIP requests a private fitting.","Post their name publicly","Confirm privately",1,"safety"],
    ["A late delivery is still pending.","Count it as sold","Verify actual receipts",1,"control"],
    ["A colleague flags fatigue.","Rotate duties","Ignore the request",0,"team"],
    ["An order misses pickup.","Wait for the guest to call","Send a verified update",1,"guest"]
  ]
];
export const initial = () => ({stock:goods.map(g=>g[3]),budget:30000,guest:80,team:80,history:[]});
export const defaults = () => ({order:goods.map(()=>0),hours:[30,30,30,30,30,30,20],price:1,answers:Array(5).fill(-1)});
const valid = (xs,n,max,min=0) => Array.isArray(xs)&&xs.length===n&&xs.every(x=>Number.isInteger(x)&&x>=min&&x<=max);
const clamp = x=>Math.min(100,Math.max(0,x));
export function project(state,plan) {
  const week=state.history.length;
  if (!plan || week>=4 || !valid(plan.order,8,500)||!valid(plan.hours,7,40)||
      !valid([plan.price],1,2)||!valid(plan.answers,5,1,-1)) return {error:"Check all quantities and hours."};
  const spend=buyCost(plan.order);
  if(spend>state.budget) return {error:"Reduce the order by $"+(spend-state.budget)+" to stay within the buying budget."};
  const hours=sum(plan.hours);
  if(plan.hours[0]+plan.hours[1]<60 || plan.hours[3]<20 || plan.hours[4]<10 || hours<150)
    return {error:"Schedule at least 60 combined lead hours, 20 checkout hours, 10 receiving hours and 150 total hours."};
  const misses=events[week].filter((e,i)=>plan.answers[i]!==-1&&plan.answers[i]!==e[3]).map(e=>e[4]);
  const missed = type=>misses.filter(t=>t===type).length;
  const capacity=Math.min(1,hours/220);
  const requests=demand(week,plan.price);
  const available=state.stock.map((q,i)=>q+plan.order[i]);
  // Apply capacity first so overlapping shortages are counted only once.
  const serviceable=requests.map(q=>Math.floor(q*capacity));
  const sold=available.map((q,i)=>Math.min(q,serviceable[i]));
  const staffingLoss=sum(requests)-sum(serviceable);
  const stockLoss=sum(serviceable)-sum(sold);
  const stock=available.map((q,i)=>q-sold[i]);
  const lost=sum(requests)-sum(sold);
  const gross=sum(sold.map((q,i)=>q*goods[i][1]*Math.round(prices[plan.price]*100)))/100;
  const report=income(gross,0,buyCost(sold),labor(plan.hours),6250+250*missed("control"));
  const guest=clamp(state.guest+5-6*missed("guest")-Math.ceil(20*lost/sum(requests)));
  const team=clamp(state.team+4-8*missed("team")-(hours<200?8:0));
  const entry={plan,report,spend,sold,requests,lost,staffingLoss,stockLoss,stock,guest,team,misses};
  return {stock,budget:state.budget-spend,guest,team,history:[...state.history,entry]};
}

// Persist decisions only. Recalculate totals on reload and reject invalid imports.
export function replay(plans) {
  let state=initial();
  if (!Array.isArray(plans)||plans.length>4) return state;
  for(const plan of plans) {
    const next=project(state,plan);
    if(next.error||plan.answers.includes(-1)) return initial();
    state=next;
  }
  return state;
}

export function results(state) {
  const total=k=>sum(state.history.map(h=>h.report[k]));
  const report=income(total("gross"),0,total("cost"),total("wages"),total("overhead"));
  const misses=state.history.flatMap(h=>h.misses);
  const lost=sum(state.history.map(h=>h.lost));
  const requested=sum(state.history.map(h=>sum(h.requests)));
  const safe=!misses.includes("safety");
  const scores=[
    ["Finance",Math.round(12*Math.min(1,report.net/100000)+13*clamp((report.margin||0)*10)/100),25,"20-1"],
    ["Inventory",Math.round(20*(requested-lost)/Math.max(1,requested+sum(state.stock))),20,"10-2"],
    ["Customer experience",Math.round(state.guest/5),20,"4-2"],
    ["Workforce",Math.round(15*state.team/100*Math.min(1,20000/Math.max(1,report.wages))),15,"18-2"],
    ["Strategy",Math.round(15*(20-misses.length)/20),15,"48-1"],
    ["Risk & compliance",safe?5:0,5,"34-1"]
  ];
  const score=sum(scores.map(s=>s[1]));
  const grade=["S","A","B","C","D","F"][[95,85,75,65,50,0].findIndex(v=>score>=v)];
  return {report,scores,score,grade,safe};
}
