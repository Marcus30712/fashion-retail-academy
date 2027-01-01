import { weeks, record, runWeek, movement } from "../pack/week.js";
import { el, mount, bar } from "./dom.js";
import { lina } from "./lina.js";

const tips = [
  "Today’s forecast assumes a discount brings more requests at a lower profit per tee. Compare units sold times profit per unit.",
  "An extra till costs $35 today. At $15 profit per tee, three extra sales cover the fee.",
  "Check how many tees remain for the weekend before discounting.",
  "Compare stock with demand for the last two days. Extra stock comes with a $25 fee.",
  "Limit expected sales to available stock, then compare the profit of both prices."
];
const btn = (title, onclick, primary=false) => el("button", {type:"button", class:"btn wide "+(primary?"primary":"ghost"), onclick}, title);
const signed = n => n > 0 ? "+" + n : String(n);
const money = n => (n < 0 ? "−$" : "$") + Math.abs(n);

export function weekPanel(app) {
  const count = weeks.filter(w => record(app.save,w).report.length).length;
  return el("section", {class:"panel study shift week-menu"},
    el("div",{class:"shift-top"},el("div",null,el("small",null,"FREE · FIVE DAYS"),el("h2",null,"Business Simulation")),lina("present")),
    el("strong",null,count+" / 4 weeks completed"),bar(count,4,"","Weeks completed"),
    weeks.map(w => {
      const r = record(app.save,w);
      return el("button",{class:"shift-option",data:{week:w.id},onclick:()=>app.show("week",{id:w.id})},
        el("small",null,w.difficulty.toUpperCase()),el("b",null,w.title),el("small",null,w.goal),
        el("strong",null,r.active.length ? "Resume day "+(r.active.length+1) : r.report.length ? "View report" : "Start week"," →"));
    }));
}

function daily(row, i, week) {
  const {option, branches, transfer, sold, missed, revenue, gain, guests, team} = row;
  const stockNote = !transfer ? "No stock moved" : branches.length === 1 ? "Received "+transfer :
    Math.abs(transfer)+(transfer>0 ? " North → South" : " South → North");
  return el("article",{class:"week-row"},
    el("b",null,"Day "+(i+1)+" · "+row.label),
    el("details",null,el("summary",null,"Day brief"),el("p",null,week.days[i].name),
      week.id==="affordable" ? el("p",null,"Lina’s tip · "+tips[i]) : null),
    option.move ? el("small",null,stockNote) : null,
    branches.map((b,j)=>el("p",null,branches.length===2 ? (j ? "South · ":"North · "):"",b.units+" of "+b.requests+" served · "+b.left+" left")),
    el("p",null,sold+" sold · "+missed+" missed · "+money(revenue)+" sales"),
    el("p",null,"Sales less "+money(revenue-option.fee-gain)+" product cost and "+money(option.fee)+" fees = "+money(gain)+" profit"),
    el("small",null,"Guests "+guests+" · Team "+team));
}

export function render(root, app, {id}) {
  const w=weeks.find(s=>s.id===id);
  const back=()=>{app.show("advanced");root.querySelector(".week-menu").scrollIntoView();};
  if(!w) return back();
  const r=record(app.save,w);
  function show(path) {
    const day=path.length, finished=day===5;
    const state=runWeek(w,path);
    const {stock,sales,profit,guests,team,log,success}=state;
    const stats={Sales:money(sales),Profit:money(profit),Guests:guests,Team:team,
      ...(stock.length===2?{North:stock[0],South:stock[1]}:{Stock:stock[0]})};
    const choose=i=>{
      const picks=[...path,i];
      const next=picks.length===5 ? {active:[],report:picks} : {...r,active:picks};
      if(!app.commit({...app.save,simWeeks:{...app.save.simWeeks,[id]:next}},true)) return;
      Object.assign(r,next);
      show(picks);
    };
    const missed=log.reduce((n,x)=>n+x.missed,0);
    mount(root,el("main",{class:"screen study math-screen shift week-screen"},
      btn("← All simulations",back),
      el("strong",null,w.title+" · "+(finished?"Week report":"Day "+(day+1)+" / 5")),
      bar(day,5,"","Trading days completed"),
      el("section",{class:"panel study"},
        el("div",null,lina(finished ? success?"joy":"notes":"think"),
          el("h1",null,finished ? success?"All targets met":"Review your week":w.days[day].name),
          el("p",null,w.goal)),
        el("div",{class:"shift-stats"},Object.entries(stats).map(([k,v])=>el("div",null,el("small",null,k),el("b",null,v)))),
        el("small",null,"Targets · "+money(w.target)+" profit · Guests "+w.guestGoal+"+ · Team 75+"),
        w.id==="affordable" && !finished ? el("p",{class:"last"},"Lina’s tip · "+tips[day]) : null,
        !finished && guests>=80 ? el("b",null,"Strong service brings one extra request per store today.") : null,
        !finished && team<72 ? el("b",null,"Fatigue limits each store to one fewer sale today.") : null),
      finished ? el("section",{class:"panel study"},
        el("h2",null,"Lina’s feedback"),
        el("p",null,profit===w.target ? "Profit met the target exactly." : profit>w.target ? "Profit above target · "+money(profit-w.target)+"." : "Profit fell short by "+money(w.target-profit)+". Compare extra sales with fees and discounts."),
        el("p",null,missed+" missed requests. "+(missed ? "Review stock and team capacity on the days shown below." : "You served every request.")),
        guests<w.guestGoal ? el("p",null,"Improve service earlier to protect later demand.") : null,
        team<75 ? el("p",null,"Finish with at least 75 team points. Below 72, each store can serve one fewer request the next day.") : null,
        btn("Replay week",()=>show([]),true),
        el("small",null,"Your last report stays saved until you finish another week.")) :
        w.days[day].options.map((o,i)=>el("button",{class:"shift-option week-choice",onclick:()=>choose(i)},
          el("b",null,movement(stock,o).label),el("small",null,stock.length===2?"North / South requests ":"Requests ",o.volume.map(n=>n+Number(guests>=80)).join(" / ")," · Fee ",money(o.fee)),
          o.move && stock.length===2 && !movement(stock,o).transfer ? el("small",null,"Fee covers the call. No units added.") : null,
          el("small",null,"Price ",money(w.price-o.cut)," · Guests ",signed(o.guests)," · Team ",signed(o.team)))),
      el("details",null,el("summary",null,"How the model works"),
        w.id==="regional" ? el("p",null,"The day-four response costs $12 for staff time, even if South has no stock and the team can only call the group. Keeping the allocation costs nothing.") : null,
        el("p",null,"Unit cost "+money(w.cost)+". Profit equals sales less the cost of sold units and fees. Stock carries over. Transfers happen before sales and cannot exceed available stock."),
        el("p",null,"Both scores start at "+w.start+"/100. Each missed request costs two guest points. Guests at 80+ add one request per store tomorrow. Team below 72 reduces tomorrow’s capacity by one per store. These are fictional assumptions.")),
      log.length ? el("section",{class:"panel study"},el("h2",null,"Trading history"),log.map((row,i)=>daily(row,i,w)).reverse()) : null));
    window.scrollTo(0,0);
  }
  show(r.active.length?r.active:r.report);
}
