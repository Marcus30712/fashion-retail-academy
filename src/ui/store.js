import { lessonNotes } from "./personal.js";
import {el,mount,dialog} from "./dom.js";
import {lina} from "./lina.js";
import {bookmark} from "./library.js";
import {metrics,calculate} from "./calculator.js";
import {extra,fields,evaluate} from "../pack/formulas.js";
import {income,goods,staff,sum,labor,buyCost,events,prices,demand,defaults,replay,project,results} from "../pack/store.js";

const fmt=n=>n.toLocaleString("en-US",{maximumFractionDigits:2});
const usd=n=>"$"+fmt(n);
const percent=(a,b)=>b?fmt(100*a/b)+"%":"N/A";
const p=text=>el("p",null,text);
const title=text=>el("h2",null,text);
const row=(a,b)=>el("div",{class:"store-row"},el("span",null,a),el("strong",null,b));
const stack=(...nodes)=>el("div",{class:"study"},nodes);
const button=(text,onclick,primary=false)=>el("button",{type:"button",class:"btn wide "+(primary?"primary":"ghost"),onclick},text);
const fold=(text,...nodes)=>el("details",null,el("summary",null,text),stack(nodes));
const panel=(name,tip,...nodes)=>el("section",{class:"store panel study"},
  el("header",null,lina("present"),el("small",null,"LINA & CO.  /  PRACTICE"),el("h1",null,name),p(tip)),nodes);
function select(label,items,change,index=0) {
  const pick=el("select",{onchange:()=>change(pick.selectedIndex)},items.map(s=>el("option",null,s)));
  pick.selectedIndex=index;
  return el("label",null,label,pick);
}
function field(label,value,oninput,decimal=false) {
  const input=el("input",{inputmode:decimal?"decimal":"numeric",value,autocomplete:"off",
    oninput:()=>oninput(input.value.trim())});
  return el("label",null,label,input);
}
function statement(r) {
  return el("div",{class:"store-ledger"},row("Gross sales",usd(r.gross)),row("Less reductions",usd(r.reductions)),
    row("Net sales",usd(r.net)),row("Cost of goods sold",usd(r.cost)),row("Gross profit",usd(r.profit)),
    row("Wages",usd(r.wages)),row("Other expenses",usd(r.overhead)),row("Operating profit",usd(r.operating)),
    row("Operating margin",r.margin===null?"N/A":fmt(r.margin)+"%"));
}

export function dictionary(app) {
  const output=stack();
  const all=[...metrics,...extra];
  const links=["21-2","5-3","5-3","5-3","5-2","5-2","38-2","9-3"];
  function show(i) {
    const m=all[i], old=i<metrics.length;
    const labels=old?m.slice(1,3):fields(m);
    const base=(old?m[3]:m[2]).map(String);
    const run=values=>old?calculate(m,values):evaluate(m,values);
    const sample=run(base);
    const equation=old?((["difference","discount"].includes(m[6])?"("+m[2]+" − "+m[1]+")":m[1])+" ÷ "+m[2]+(m[4]==="%"?" × 100":"")):m[1];
    const result=el("div",{role:"status"});
    const values=[...base];
    const update=()=>{
      const answer=run(values);
      mount(result,answer.error?p(answer.error):[row("Your result",answer.result),p(answer.formula),p(answer.tip)]);
    };
    const inputs=labels.map((label,j)=>field(label,values[j],v=>{values[j]=v;update();},true));
    mount(output,row(m[0],bookmark(app,"formula:"+m[0],m[0])),
      el("small",null,"Related lesson · "+(old?links[i]:m[5])),p(equation),
      fold("Worked example",p(sample.formula+" = "+sample.result),p(sample.tip)),inputs,result,
      button("Reset example",()=>show(i)));
    update();
  }
  const start=Math.max(0,all.findIndex(m=>m[0]===app.formula));
  app.formula=null;
  show(start);
  return panel("Formula dictionary","Change the sample numbers to compare results. Use USD and a single reporting period.",
    select("Metric",all.map(m=>m[0]),show,start),output);
}

const scenarios=[
  ["Gross sales",0,120000,"How much more did customers buy before deductions?"],
  ["Returns & discounts",1,18000,"What remains after price reductions and refunds?"],
  ["Cost of goods sold",2,50000,"How much gross profit remains when supplier costs rise?"],
  ["Gross profit",2,40000,"What happens to the gross margin if sourcing costs fall?"],
  ["Operating expenses",3,15000,"Can the shop absorb higher rent?"],
  ["Labor cost",4,25000,"How much extra gross profit would cover this staffing increase?"],
  ["Operating profit",5,8000,"Does a campaign pay for itself if sales do not change?"],
  ["Operating margin",6,10000,"Compare the share of sales left after operating expenses."],
  ["Budget vs. actual",0,95000,"Where did the shop miss its $10,000 profit budget?"],
  ["Protect profit",4,24000,"Find a way to keep the new staffing level and restore $10,000 profit."]
];
function unitEconomics() {
  const labels=["Ticket price","Units sold","Unit cost","Discount %","Return %"];
  const values=[50,2000,20,10,5];
  const output=el("div",{role:"status"});
  function update() {
    const [price,units,cost,discount,returns]=values;
    if(values.some(v=>!Number.isFinite(v)) || discount>100 || returns>100)
      return mount(output,"Use whole numbers and percentages from 0 to 100.");
    const kept=units-Math.round(units*returns/100);
    const gross=price*units;
    const net=price*kept*(100-discount)/100;
    mount(output,row("Returned units",units-kept),statement(income(gross,gross-net,cost*kept,20000,25000)));
  }
  update();
  return fold("Test pricing, volume & returns",p("Independent month. Returned items go back into stock. Round returns to whole units. Wages $20,000 and overhead $25,000."),
    el("div",{class:"store-grid"},labels.map((label,i)=>field(label,values[i],v=>{
      values[i]=/^\d{1,6}$/.test(v)?Number(v):NaN; update();
    }))),output);
}

function sizes() {
  const variants=[["XS",12,2],["S",18,8],["M",2,16],["L",4,14],["XL",15,3]];
  return fold("Size mix · Navy T-shirt",p("Compare on-hand units with weekly sales. A full rail can still be missing the sizes shoppers need."),
    variants.map(([size,on,weekly])=>stack(row(size+" · "+on+" on hand",weekly+" sold / week"),
      el("meter",{min:0,max:6,value:on/weekly,"aria-label":size+" weeks of cover"}),
      el("small",null,fmt(on/weekly)+" weeks of cover"))),
    fold("Which sizes need attention?",p("M and L have less than one week of cover. Check incoming quantities, time to delivery, stockout days and your budget before buying more.")));
}

export function workshop() {
  const output=stack();
  function show(i) {
    const [,idx,value,question]=scenarios[i];
    const vals=[110000,10000,45000,12000,20000,4000,9000];
    vals[idx]=value;
    const result=el("div",{role:"status"});
    function update() {
      if(vals.some(v=>!Number.isFinite(v))||vals[1]>vals[0]) return mount(result,"Use whole dollars. Reductions cannot exceed gross sales here.");
      const [gross,deductions,cost,rent,wages,marketing,other]=vals;
      const r=income(gross,deductions,cost,wages,rent+marketing+other);
      mount(result,statement(r),row("Gross margin",percent(r.profit,r.net)),row("Profit vs. budget",usd(r.operating-10000)),
        fold("Check my reasoning",p("Net sales minus product cost leaves "+usd(r.profit)+". Subtract "+usd(r.wages+r.overhead)+" in operating expenses."),
          p(r.operating>=10000?"Budget achieved. Check whether your assumptions about sales volume are realistic.":"At unchanged costs, another "+usd(10000-r.operating)+" in net sales would close the gap.")));
    }
    mount(output,p(question),el("div",{class:"store-grid"},["Gross sales","Reductions","Cost of sales","Rent","Wages","Marketing","Other incl. utilities"].map((name,j)=>
      field(name,vals[j],v=>{vals[j]=/^\d{1,8}$/.test(v)?Number(v):NaN;update();}))),result,button("Restart exercise",()=>show(i)));
    update();
  }
  show(0);
  return panel("P&L workshop","Monthly budget · $100,000 net sales and $10,000 operating profit. Change any amount independently.",
    select("Exercise",scenarios.map(([s],i)=>(i+1)+". "+s),show),output,unitEconomics());
}

const buying=[
 ["Receiving","A carton says 16. You count 14 twice.","Record 14 and flag the shortage","Post 16","Only verified units enter stock."],
 ["SKU check","The label says M. The order says L.","Accept the same style","Separate the mismatch","Size changes the SKU."],
 ["Allocation","Two stores need stock. One has two days of cover, the other ten.","Split equally","Investigate the two-day store first","Check inbound orders before moving units."],
 ["Replenishment","Demand is 4 daily, lead time 3 days and buffer 2. Position is 13.","Reorder","Wait for zero","The trigger is 4 × 3 + 2 = 14."],
 ["Sell-through","30 of 50 units sold. No other movements.","60%","150%","Divide sold units by the original batch."],
 ["Stock cover","60 units remain. Weekly demand is 12.","12 weeks","5 weeks","60 ÷ 12 gives five weeks."],
 ["Transfers","The sending branch dispatches eight units.","Add a customer sale","Record goods in transit","Confirm receipt at destination before making stock available."],
 ["Markdown","A $50 item costs $30. The new price is $35.","$5 gross profit","$15 gross profit","The $15 is the markdown. Subtract cost from the new price."],
 ["Shrinkage","The ledger shows 50, the recount 48.","Investigate a two-unit gap","Assume theft","Check receiving and transfers before assigning a cause."],
 ["Open-to-buy","Planned receipts cost $9,000. Already ordered $3,000.","$12,000 available","$6,000 available","Subtract outstanding commitments once."],
 ["ABC analysis","Rank by annual usage value. A sells 100 at $8 cost, B sells 60 at $25.","B ranks higher","A ranks higher","B represents $1,500 of cost versus $800 for A."],
 ["GMROI","Annual gross profit $4,500. Average inventory at cost $3,000.","0.67×","1.5×","Each dollar of average inventory generated $1.50 in gross profit."]
];
const staffing=[
 ["Opening","Only the stock associate arrives.","Wait for the authorized lead","Open alone","Protect the opening controls."],
 ["Peak traffic","Traffic doubles at lunch.","Keep displays fully staffed","Move trained support to checkout","Prioritize the queue while retaining floor cover."],
 ["Skills","A new employee cannot process refunds yet.","Assign a trained cashier","Leave them alone","Give supervised practice before independent work."],
 ["Breaks","A cashier has a protected break.","Postpone indefinitely","Arrange relief","Cover the role without losing the break."],
 ["Absence","The lead calls in sick.","Find a qualified substitute","Leave keys unattended","Keep authorization and handover intact."],
 ["Training","A new hire needs coaching.","Use a quiet period","Interrupt the busiest hour","Protect peak coverage."],
 ["Delegation","Two tasks need owners.","Ask everyone to help","Name owners and deadlines","Check progress at the agreed time."],
 ["Labor ratio","Wages are $200 on $1,000 net sales.","5%","20%","Divide wages by sales."],
 ["Productivity","$840 sales and 24 paid hours.","$35 per hour","$24 per hour","Include paid support time in the denominator."],
 ["Waiting time","A queue grows while fitting rooms are busy.","Close all fitting rooms","Call a trained backup","Protect both customer touchpoints."],
 ["Fatigue","The receiving team reports strain.","Rotate duties safely","Increase the pace","Pause unsafe work and adjust the plan."],
 ["Handover","A guest is expecting a call.","Leave a vague note","Assign an owner and a time","Confirm the next shift accepts the handover."]
];
const keys=["011001100101","010100111101"];
function exercises(team) {
  const cases=team?staffing:buying;
  const body=stack();
  function draw(i) {
    const [,question,a,b,why]=cases[i];
    const answer=el("p",{role:"status"});
    mount(body,p(question),[a,b].map((text,j)=>button(text,()=>{answer.textContent=(Number(keys[+team][i])===j?"Correct. ":"Check again. ")+why;})),answer);
  }
  draw(0);
  return fold("Practice · 12 decisions",select("Challenge",cases.map(c=>c[0]),draw),body);
}

function controls(team,state,plan,update) {
  const data=team?staff:goods;
  const values=team?plan.hours:plan.order;
  const summary=el("div",{role:"status"});
  const forecasts=[];
  function refresh() {
    if(values.some(v=>!Number.isFinite(v))) { mount(summary,"Enter whole numbers."); update(); return; }
    if(team) mount(summary,row("Paid hours",sum(values)),row("Weekly wages",usd(labor(values))));
    else {
      const forecast=demand(state.history.length,plan.price);
      forecasts.forEach((f,i)=>f.textContent="On hand "+state.stock[i]+" · Demand "+forecast[i]+" · Cost "+usd(goods[i][2])+" · Price "+usd(goods[i][1]*prices[plan.price]));
      mount(summary,row("Order cost",usd(buyCost(values))),row("Budget left",usd(state.budget-buyCost(values))));
    }
    update();
  }
  const rows=data.map(([name,role,cost],i)=>{
    const meta=el("small",null,team?role+" · "+usd(cost)+"/h":"");
    forecasts.push(meta);
    return el("div",{class:"store-input"},el("div",null,el("strong",null,name),el("br"),meta),
      field((team?"Hours":"Order"),values[i],v=>{values[i]=/^\d{1,3}$/.test(v)?Number(v):NaN;refresh();}));
  });
  refresh();
  return stack(team?p("Weekly paid hours · 0–40 per person. Minimums: 60 lead hours combined, 20 checkout, 10 receiving and 150 total. Full capacity at 220 hours."):
    select("Ticket pricing",["10% off","Standard","20% above standard"],i=>{plan.price=i;refresh();},plan.price),rows,summary);
}

export function inventory() {
  const plan=defaults(),state=replay([]),out=stack();
  function update() {
    const next=project(state,plan);
    if(next.error) return mount(out,next.error);
    const day=next.history[0];
    mount(out,title("Projected week"),row("Sell-through",percent(sum(day.sold),sum(day.sold)+sum(day.stock))),
      row("Stock left at cost",usd(buyCost(day.stock))),demandReview(day),
      fold("Sales / remaining",goods.map(([name],i)=>row(name,day.sold[i]+" / "+day.stock[i]))));
  }
  return panel("Inventory & buying","Week 1 · $30,000 at cost. Deliveries arrive before sales. Try ordering only enough to meet demand.",
    controls(false,state,plan,update),out,sizes(),exercises(false));
}
export function workforce() {
  const plan=defaults(),state=replay([]),out=stack();
  function update() {
    const next=project(state,plan);
    if(next.error) return mount(out,next.error);
    const day=next.history[0];
    mount(out,row("Sales per paid hour",usd(day.report.net/sum(plan.hours))),row("Labor share",percent(day.report.wages,day.report.net)),
      row("Weekly budget left",usd(5000-day.report.wages)),p(day.team<80?"The team is stretched. Try at least 200 paid hours.":"Check peak coverage as well as total hours."));
  }
  return panel("Workforce planning","Plan Week 1 with opening stock and standard prices. The $5,000 wage target is for this fictional store.",
    controls(true,state,plan,update),out,schedule(),exercises(true));
}

function schedule() {
  const output=el("div",{role:"status"});
  const blocks=["09–11","11–13","13–15","15–17","17–19","19–21"];
  const need=[2,3,4,5,3,2];
  // Each assignment is one two-hour block. A gap is a protected break.
  const shifts=[[0,1,3,4],[2,3,5],[1,2,3],[0,1,3,5],[2,3,4],[2,4],[]];
  function update() {
    const pay=labor(shifts.map(s=>2*s.length));
    const flags=[];
    shifts.forEach((s,i)=>{
      if(s.length>4||s.some(n=>s.includes(n+1)&&s.includes(n+2))) flags.push(staff[i][0]+" needs a shorter shift or a break.");
    });
    const coverage=blocks.map((label,n)=>{
      const count=shifts.filter(s=>s.includes(n)).length;
      const lead=shifts[0].includes(n)||shifts[1].includes(n);
      if (!lead) flags.push(label+" needs a lead.");
      if (count<need[n]) flags.push(label+" needs "+(need[n]-count)+" more.");
      return row(label,count+" / "+need[n]);
    });
    mount(output,row("Wages / budget",usd(pay)+" / $650"),coverage,p(flags.join(" ")||"Coverage and breaks met."),pay>650?p("Over budget. Review overlapping shifts."):null);
  }
  update();
  return fold("Saturday · build a schedule",p("Independent exercise. Each block needs a lead. Alex and Mia are leads. Allow a break after two consecutive blocks and at most four blocks per person. Counts show assigned / required."),
    staff.map(([name],i)=>fold(name,el("div",{class:"store-grid"},blocks.map((label,n)=>el("label",null,
      el("input",{type:"checkbox",checked:shifts[i].includes(n),onchange:e=>{
        shifts[i]=e.target.checked?[...shifts[i],n]:shifts[i].filter(b=>b!==n);update();
      }}),label))))),output);
}

function demandReview(entry) {
  return fold("Unfilled demand · "+entry.lost+" units",
    row("Staffing limit",entry.staffingLoss),row("Stock shortage",entry.stockLoss),
    p("We count demand beyond staff capacity first. Only the remaining requests are checked against stock."),
    entry.staffingLoss?p("Compare the wage cost of moving toward 220 hours with the extra gross profit."):null,
    entry.stockLoss?p("Check which products sold out before increasing orders."):null);
}

const consequences={
  control:"Adds $250 to this week’s overhead.",
  guest:"Costs 6 guest points before the weekly cap.",
  team:"Costs 8 team points before the weekly cap.",
  safety:"Blocks a pass even if the financial targets are met."
};

export function manager(app) {
  const body=stack();
  const names=["Know your store","Drive sales","Handle disruption","Protect profit"];
  let state=replay(app.save.storePlans);
  function persist(plans) {
    if(!app.commit({...app.save,storePlans:plans},true)) return;
    state=replay(plans);
    draw();
    window.scrollTo(0,0);
  }
  const reset=button("Start over",async()=>{
    if(await dialog({title:"Restart LINA & CO.?",body:"This clears only your four-week simulation.",buttons:[
      {label:"Cancel"},{label:"Restart",value:true,kind:"primary"}]})) persist([]);
  });
  function draw() {
    const week=state.history.length;
    const {report,scores,score,grade,safe}=results(state);
    const history=state.history.map((h,i)=>fold("Week "+(i+1)+" · "+usd(h.report.operating)+" profit",
      statement(h.report),row("Orders at cost",usd(h.spend)),row("Units sold",sum(h.sold)),demandReview(h),
      row("Price vs. ticket",["−10%","Standard","+20%"][h.plan.price]),row("Paid hours",sum(h.plan.hours)),
      goods.map(([name],j)=>row(name+" · in / sold / left",[h.plan.order[j],h.sold[j],h.stock[j]].join(" / "))),
      staff.map(([name],j)=>row(name,h.plan.hours[j]+" h")),
      events[i].map(([prompt,a,b,key,type],j)=>{
        const answer=h.plan.answers[j];
        return stack(el("strong",null,prompt),p("Your choice · "+[a,b][answer]),
          answer===key?p("✓ Correct"):p(consequences[type]+" Next time · "+[a,b][key]));
      })));
    const dashboard=stack(row("Sales / $100,000",usd(report.net)),row("Operating margin / 10%",percent(report.operating,report.net)),
      row("Buying budget left",usd(state.budget)),row("Wages / $20,000",usd(report.wages)),row("Guest / team",state.guest+" / "+state.team));
    if(week===4) {
      const priorities=scores.filter(([,n,max])=>n<max).sort((a,b)=>a[1]/a[2]-b[1]/b[2]);
      mount(body,title("Management report"),row("Score",score+" / 100"),
        el("strong",null,safe?"Grade "+grade:"Safety review required · no pass"),
        p(!safe?"Revisit safety and privacy decisions before retrying.":score>=65?"Simulation passed.":"Practice again to reach 65."),
        dashboard,statement(report),scores.map(([name,n,max])=>row(name,n+" / "+max)),
        title("Lina’s review"),p("Strongest area · "+[...scores].sort((a,b)=>b[1]/b[2]-a[1]/a[2])[0][0]),
        priorities.length?priorities.slice(0,2).map(([name,,,id])=>lessonNotes(app,name,id)):p("Full score. Compare your results with the targets above, then try a different price plan."),
        title("Review decisions"),history,reset);
      return;
    }
    const plan=defaults();
    const preview=el("div",{role:"status"});
    const confirm=button("Confirm week "+(week+1),()=>{
      const next=project(state,plan);
      if(!next.error&&!plan.answers.includes(-1)) persist(next.history.map(h=>h.plan));
    },true);
    function update() {
      const next=project(state,plan);
      const left=plan.answers.filter(n=>n===-1).length;
      confirm.disabled=Boolean(next.error||left);
      if(next.error) return mount(preview,p(next.error));
      const entry=next.history[week];
      mount(preview,row("Projected units sold",sum(entry.sold)),demandReview(entry),
        row("Closing units",sum(next.stock)),statement(entry.report),
        p(left?left+" decisions remaining. Forecast excludes unanswered events.":"Ready to post. Confirmed weeks are saved on this device."));
    }
    const incidents=events[week].map(([prompt,a,b],i)=>{
      const picks=[a,b].map((label,j)=>button(label,()=>{
        plan.answers[i]=j;
        picks.forEach((btn,k)=>btn.setAttribute("aria-pressed",String(k===j)));
        update();
      }));
      return stack(el("strong",null,(i+1)+". "+prompt),picks);
    });
    mount(body,title("Week "+(week+1)+" · "+names[week]),dashboard,
      week?fold("Week "+week+" feedback",statement(state.history.at(-1).report),
        demandReview(state.history.at(-1)),
        p("Decisions to review · "+state.history.at(-1).misses.length+" of 5. Open Past weeks for each choice and its impact."),
        safe?null:p("Safety review required. Finish this run for practice, then restart to qualify for a pass.")):null,
      fold("How the store works",p("Opening stock is already paid for. Orders arrive immediately and use your remaining cost budget. Only sold goods enter cost of sales. Prices are realized selling prices. No returns or tax in this model."),
        p("Demand changes with price and week. Hours below 220 scale sales capacity down for every product. Lost demand includes stock shortages. Weekly overhead is $6,250 plus $250 per missed control."),
        p("Guest and team decisions affect satisfaction. Unsafe choices block a pass. Score weights: finance 25, inventory 20, service 20, workforce 15, strategy 15 and safety 5. Only confirmed weeks are saved.")),
      p(["Check opening inventory before ordering. Start with your highest demand lines.",
        "Weekend traffic is up. Test how price changes affect both demand and profit.",
        "Denim demand is up. Check the budget you will need for next week.",
        "Last week. Balance missed sales against excess stock."][week]),
      fold("1 · Pricing & orders",controls(false,state,plan,update)),
      fold("2 · Weekly staffing",controls(true,state,plan,update)),
      fold("3 · Store decisions",incidents),title("Projected P&L"),preview,confirm,
      week?[title("Past weeks"),history,reset]:null);
    update();
  }
  draw();
  return panel("Store Manager","Four weeks at LINA & CO. · Fictional USD scenario. Practice does not change XP.",body);
}
