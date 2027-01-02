import {el} from "./dom.js";
import {lina} from "./lina.js";
import {lastUnit,projection,seasonPlan,baseline,compare} from "../pack/buyingLab.js";

const money=n=>(n<0?"−$":"$")+Math.abs(n);
const p=text=>el("p",null,text);
const row=(label,value)=>el("div",{class:"shop-row"},label,el("strong",null,value));
const button=(label,onclick)=>el("button",{type:"button",class:"btn ghost",onclick},label);
const status=()=>el("div",{"aria-live":"polite"});
const step=(name,...body)=>el("details",{class:"panel review-notes"},el("summary",null,name),...body);

export function buyingLab(){
  const stock=status(), signals=status(), buying=status(), accounts=status(), report=status();
  const events=[];
  const add=(action,id)=>{events.push([action,id]); reconcile();};
  function choice(label,values,change){
    const input=el("select",{onchange:change,"aria-label":label},values.map(v=>el("option",null,v)));
    return {input,field:el("label",null,label,input)};
  }
  const incoming=choice("Confirmed incoming",[0,2,4],reconcile);
  const damaged=choice("Damaged units",[0,1,2],reconcile);
  function reconcile(){
    const s=lastUnit(events);
    const controls=[];
    if(!events.length){
      for(const id of ["Web","Store"]) controls.push(button(id+" requests first",()=>{
        events.push(["hold",id],["hold",id==="Web"?"Store":"Web"]);
        reconcile();
      }));
    } else if(s.held){
      controls.push(button("Fulfill "+s.held,()=>add("ship",s.held)),
        button("Cancel "+s.held,()=>add("cancel",s.held)));
    } else if(!s.sold && s.released===1){
      controls.push(button("Retry "+(events[1][1]),()=>add("hold",events[1][1])));
    }
    if(s.released && events.filter(([a])=>a==="cancel").length===s.released){
      controls.push(button("Repeat cancellation",()=>{
        const id=events.find(([a])=>a==="cancel")[1];
        events.push(["cancel",id]);
        reconcile();
      }));
    }
    if(events.length) controls.push(button("Reset claims",()=>{events.length=0; reconcile();}));
    stock.replaceChildren(row("Free",s.free),row("Reserved",s.held||"None"),
      row("Fulfilled",s.sold||"None"),row("Releases to date",s.released),
      ...s.log.map(entry=>el("small",null,entry)),...controls);
    const {free,projected,order}=projection(+incoming.input.value,+damaged.input.value,events);
    signals.replaceChildren(row("Free now",free),row("Projected",projected),
      p(order?"Order "+order+" units to reach eight.":"Above four. No order needed."),
      p("A canceled hold releases one unit once. A fulfilled hold moves out of stock and out of holds together."));
  }
  const buy=choice("Opening buy",[10,6,8,12,14,16],calculate);
  const type=choice("Supply",["Seasonal","Basic"],calculate);
  const price=choice("Selling price ($)",[30,24,36],calculate);
  const recovery=choice("Recovery per unit ($)",[5,0,12],calculate);
  const note=el("textarea",{rows:4,maxlength:800,"aria-label":"Manager note",
    placeholder:"I would … because … The risk is … For customers I would …"});
  const labels=["Units filled","Contribution ($)","Week two misses"];
  const answers=labels.map(label=>el("input",{type:"number",step:"1","aria-label":label}));
  const pairs=labels.map(()=>el("strong"));
  const clear=()=>report.replaceChildren();
  for(const field of [...answers,note]) field.oninput=clear;
  let plan;
  function calculate(){
    const amount=+buy.input.value, value=+recovery.input.value, ticket=+price.input.value;
    plan=seasonPlan(amount,type.input.selectedIndex===1,value,ticket);
    const alt=seasonPlan(amount,!type.input.selectedIndex,value,ticket);
    buying.replaceChildren(row("Week 1 · filled / 6",plan.first),row("Restock",plan.delivery),
      row("Week 2 · filled / 8",plan.second),row("Missed requests",plan.missed),
      row("Missed contribution",money(plan.lost)),row("Closing units",plan.closing),
      row("Recovery outlook",money(plan.outlook)),
      row(type.input.selectedIndex?"Seasonal outlook":"Basic outlook",money(alt.outlook)),
      p("Each missed sale could add "+money(ticket-14)+" after product and dispatch costs, assuming no extra rush fee or return. This is an estimate, not a booked loss."),
      p("Outlook = operating profit + "+plan.closing+" × ("+money(value)+" recovery − $12 cost). A short fashion season can end before another delivery arrives."));
    accounts.replaceChildren(row("Gross · "+plan.sold+" shipped",money(plan.gross)),
      row("Refund · 1 unit",money(-plan.refunds)),row("Net sales",money(plan.net)),
      row("Cost · "+(plan.sold-1)+" kept",money(-plan.cost)),
      row("Dispatch + rush fees",money(-plan.charges)),row("Contribution",money(plan.contribution)),
      row("Fixed costs","−$45"),row("Operating profit",money(plan.profit)),
      row("Stock at cost",money(plan.inventory)),
      p("Reconcile units: "+amount+" bought + "+plan.delivery+" restocked = "+(plan.sold-1)+" kept + "+plan.closing+" in stock. Recovery has not occurred."));
    pairs.forEach((node,i)=>{
      const values=x=>[x.sold,x.contribution,8-x.second][i];
      node.textContent=values(plan)+" / "+values(baseline);
    });
    answers.forEach(a=>a.value="");
    report.replaceChildren();
  }
  function reflection(){
    const total=el("strong",null,"Writing · self-check 0/3");
    const checks=["I linked stock to demand.","I explained a cost or margin trade-off.","I proposed a specific customer action."].map(label=>{
      const input=el("input",{type:"checkbox",onchange:()=>{
        total.textContent="Writing · self-check "+checks.filter(c=>c.input.checked).length+"/3";
      }});
      return {input,line:el("label",null,input,label)};
    });
    return el("fieldset",null,el("legend",null,total),checks.map(c=>c.line));
  }
  function grade(){
    if(!note.value.trim() || answers.some(a=>!Number.isInteger(a.valueAsNumber))){
      report.replaceChildren(p("Complete the three signed changes and your recommendation."));return;
    }
    const expected=compare(plan);
    const marks=expected.map((v,i)=>Number(v===answers[i].valueAsNumber));
    report.replaceChildren(el("h3",null,"Evidence · "+marks.reduce((a,b)=>a+b,0)+"/3"),
      ...labels.map((label,i)=>row(label+" · "+marks[i]+"/1",expected[i])),
      p("Review your note against Lina’s example. The score checks the figures only."),
      p("We filled "+plan.sold+" of 14 requests and earned "+money(plan.contribution)+" before fixed costs. "+
        (plan.second<8?"Offer a waitlist for "+(8-plan.second)+" missed requests without promising a delivery.":"All eight second-week requests were filled. Check leftover risk before buying more.")),
      reflection());
  }
  reconcile();calculate();
  const intro=step("1 · The last tee",p("Web and Store both want the last available medium. Choose which request reaches the shared stock record first. Try canceling and sending the same cancellation twice."),stock);
  intro.open=true;
  return el("section",{class:"shop-lab buying-lab"},
    el("header",{class:"practice-title"},el("h1",null,"Seasonal Buying Lab"),lina("present")),
    p("Two fictional exercises. Steps 1–2 share stock. Steps 3–5 start a new season. Practice stays on this screen only."),
    intro,
    step("2 · Reorder alerts",p("Seven tees across sizes include the medium above. Two other tees are on hold. Damaged units are separate. Add incoming stock to free units. At four or fewer, order up to eight."),incoming.field,damaged.field,signals),
    step("3 · Plan a season",p("Six requests in week one, eight in week two. Demand stays fixed to isolate the effect of your choices. Seasonal tees get one buy. Basics refill to six before week two for $3 extra per added unit."),
      p("Each tee costs $12 plus $2 per shipment. One sale is fully refunded after week two and returns to stock. Fixed costs are $45. Recovery is the estimated net resale value of each leftover tee."),
      buy.field,type.field,price.field,recovery.field,buying),
    step("4 · Profit and loss",p("Use your plan from step 3. Every shipment incurs dispatch cost, even when refunded."),accounts),
    step("5 · Manager capstone",p("Benchmark: 10 seasonal tees at $30, recovery $5. Change the plan in step 3. Subtract the benchmark from your plan. Enter negative numbers for decreases."),
      ...labels.map((label,i)=>el("label",null,label+" · change",row("Plan / benchmark",
        pairs[i]),answers[i])),
      p("Recommend a plan. Explain availability, margin and how you would help shoppers. Changing the plan clears scores. Revise your note before checking again."),
      note,button("Check my plan",grade),report));
}
