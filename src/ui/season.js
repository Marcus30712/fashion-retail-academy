import { el } from "./dom.js";
import { lina } from "./lina.js";
import { products, season, trade, score } from "../pack/onlineStore.js";

const usd = n => (n<0?"−$":"$")+Math.abs(n);
const row = (name,value)=>el("div",{class:"shop-row"},name,el("strong",null,value));
const action = (text,onclick)=>el("button",{class:"btn primary",onclick},text);

import { checkpoint, seasons, seasonAwards } from "../pack/seasons.js";

export function seasonPanel(app) {
  const history = seasons(app.save).active;
  const root = el("section",{class:"shop-lab",tabindex:"-1"});
  function show(...content) {
    root.replaceChildren(...content);
    if (root.isConnected) {
      root.focus({preventScroll:true});
      root.scrollIntoView({block:"start"});
    }
  }
  function week() {
    const last = history.at(-1);
    const [name,visits,risk] = season[history.length];
    const form = el("div",{class:"panel study"});
    function choice(label,values,index=0) {
      const input = el("select",{"aria-label":label},values.map(v=>el("option",null,v)));
      input.selectedIndex=index;
      form.append(el("label",null,label,input));
      return input;
    }
    const product = choice("Season product",products.map(p=>p.name),last?.product);
    product.disabled=!!last;
    const price = choice("Unit price",[],0);
    const cost = el("small",{class:"muted"});
    form.append(cost);
    product.onchange=()=>{
      const p=products[product.selectedIndex];
      price.replaceChildren(...p.prices.map(v=>el("option",null,usd(v))));
      price.selectedIndex=last?.tier ?? 1;
      cost.textContent=usd(p.cost)+" per unit + $4 per shipment. Purchase intent by price: "+p.rates.join("% / ")+"%.";
    };
    product.onchange();
    const buy=choice("Add stock",[0,8,16,24,32],last?1:2);
    const channel=choice("Channel",["Search","Social"],last?.channel==="Social"?1:0);
    const ads=choice("Budget",["$0","$50","$100"],(last?.ads ?? 50)/50);
    const guide=choice("Size guide",["Off","On"],Number(last?.guide ?? false));
    const returns=choice("Return checks",["After season · $1 each","This week · $3 each"]);
    form.append(el("details",null,el("summary",null,"How decisions work"),
      el("p",null,"Each dollar buys two search visits (+2 points of intent) or three social visits (−1 point, minimum 1%). A guide adds one point to intent and cuts return risk by five points. Demand rounds down, returns round to the nearest unit."),
      el("p",null,"Refunds are immediate. Checked returns rejoin stock for next week. Deferred returns stay off sale until season end. Only kept items incur product cost. Shipping applies to every sale.")),
      action("Close week "+(history.length+1),()=>{
        const plan={product:product.selectedIndex,tier:price.selectedIndex,buy:Number(buy.value),
          channel:channel.value,ads:ads.selectedIndex*50,guide:!!guide.selectedIndex,express:!!returns.selectedIndex};
        const w=trade(history,plan);
        const other=trade(history,{...plan,channel:plan.channel==="Search"?"Social":"Search"});
        const previousBest = seasons(app.save).best;
        if (!app.commit(checkpoint(app.save,[...history,w]),true)) return;
        history.push(w);
        show(el("h2",null,name+" · "+usd(w.contribution)),
          el("div",{class:"panel study"},report(w),
            el("h3",null,"Same budget, different channel"),
            [w,other].map(v=>row(v.channel+" · "+v.paid+" paid visits",usd(v.contribution))),
            el("small",null,"Weekly contribution under each choice. Only "+w.channel+" counts."),
            action(history.length===4?"View report card":"Plan week "+(history.length+1),history.length===4?()=>finish(previousBest):week)));
      }));
    show(el("h1",null,"Week "+(history.length+1)+" · "+name),
      el("p",null,"Four-week goal · $400 contribution. Fictional practice. Each closed week saves on this device."),
      el("strong",null,visits+" organic visits · "+risk+"% return risk"),
      archive(),row("Opening stock",last?.closing ?? 0),form);
  }
  function report(w) {
    return [el("strong",null,w.channel+" · "+w.sold+" sold at "+usd(w.price)),
      row("Missed orders",w.missed),row("Refunds · "+w.returned,usd(w.refund)),
      row("Net sales",usd(w.net)),row("Cost of kept items",usd((w.sold-w.returned)*products[w.product].cost)),
      row("Shipping + checks",usd(w.sold*4+w.returned*(w.express?3:1))),
      row("Ads",usd(w.ads)),row("Next available stock",w.closing),row("New deferred units",w.pending)];
  }
  function archive() {
    const {reports,best}=seasons(app.save);
    if (!best) return null;
    return el("details",{class:"panel season-archive"},
      el("summary",null,"Past seasons · Best "+usd(score(best).contribution)),
      el("small",null,"Latest 10 seasons, newest first. Personal best includes all seasons."),
      reports.map((weeks,i)=>{
        const r=score(weeks);
        return el("details",null,el("summary",null,(i===0?"Latest":i+" ago")+" · "+products[weeks[0].product].name+" · "+usd(r.contribution)),
          row("Behind best",usd(score(best).contribution-r.contribution)),
          row("Net sales",usd(r.net)),row("Sold / returned",r.sold+" / "+r.returned),
          row("Refunds",usd(r.refunds)),row("Missed orders",r.missed),row("Cash in stock",usd(r.tied)),
          review(r),
          weeks.map((w,j)=>el("details",null,el("summary",null,season[j][0]+" · "+usd(w.contribution)),report(w))));
      }));
  }
  function review(s) {
    const picks=[];
    if (s.missed) picks.push(["ec-operations","EC10.3","Set a low-stock alert"]);
    if (s.returned) picks.push(["ec-omnichannel","EC23.2","Inspect before restocking"]);
    if (s.contribution<400 || !picks.length) picks.push(["ec-growth","EC16.3","Can a 4× campaign lose money?"]);
    return picks.map(([currentPack,lessonId,title])=>el("button",{class:"btn ghost",onclick:()=>{
      if (app.commit({...app.save,currentPack},true)) app.show("lesson",{lessonId});
    }},"Review "+lessonId+" · "+title));
  }
  function finish(previousBest) {
    const s=score(history);
    show(el("header",{class:"practice-title"},el("h1",null,"Season report card"),lina("present")),
      el("div",{class:"panel study"},
        el("h2",null,usd(s.contribution)+" / $400 · "+(s.contribution>=400?"Goal reached":"Below target")),
        el("small",null,"Contribution before fixed costs · "+products[history[0].product].name),
        row("Net sales",usd(s.net)),row("Sold / returned",s.sold+" / "+s.returned),
        row("Refunds",usd(s.refunds)),row("Missed orders",s.missed),row("Cash in stock",usd(s.tied)),
        row("Personal best",usd(score(seasons(app.save).best).contribution)),
        previousBest && row("Change vs previous best",usd(s.contribution-score(previousBest).contribution)),
        el("small",null,"Earned badges · "+seasonAwards(app.save).filter(a=>a[2]).map(a=>a[0]).join(" · ")),
        el("h3",null,"Lina’s review"),
        el("p",null,s.missed?"You missed demand. Check which weeks needed stock before increasing ad spend.":
          s.tied?"You filled demand. Try smaller deliveries to free up cash.":"You matched stock to demand. Compare ad costs next."),
        s.returned>0 && el("p",null,history.some(w=>!w.guide)?"Test a size guide to reduce refunds.":"Compare the extra check fee with the value of getting returns back on sale sooner."),
        review(s),archive(),history.map((w,i)=>el("details",null,el("summary",null,season[i][0]+" · "+usd(w.contribution)),report(w))),
        action("New season",()=>{history.length=0;week();})));
  }
  week();
  return root;
}
