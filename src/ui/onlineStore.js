import { seasons } from "../pack/seasons.js";
import { seasonPanel } from "./season.js";
import { el } from "./dom.js";
import { lina } from "./lina.js";
import { products, simulate } from "../pack/onlineStore.js";

const money = n => (n < 0 ? "−$" : "$") + Math.abs(n);

export function onlineStore(app,resume=false) {
  let previous;
  const results = el("section",{class:"panel study shop-report",tabindex:"-1"});
  results.hidden = true;
  const select = (name, choices, index=0) => {
    const field = el("select",{"aria-label":name},choices.map(c=>el("option",null,c)));
    field.selectedIndex = index;
    return field;
  };
  const item = select("Product",products.map(p=>p.name));
  const listing = select("Listing",["Photo and title","+ Fit and size guide"]);
  const price = select("Price",[],0);
  const ads = select("Ad spend",["$0","$50","$100"],1);
  const stock = select("Stock",["8 units","16 units","32 units"],1);
  const cost = el("small",{class:"muted"});
  function updateProduct() {
    const p = products[item.selectedIndex];
    price.replaceChildren(...p.prices.map(n=>el("option",null,money(n))));
    price.selectedIndex = 1;
    cost.textContent = money(p.cost) + " per item sold + $4 shipping per order.";
  }
  updateProduct();
  item.onchange = updateProduct;
  function run() {
    const plan = {product:item.selectedIndex, detailed:listing.selectedIndex === 1,
      tier:price.selectedIndex, ads:ads.selectedIndex*50, stock:8*2**stock.selectedIndex};
    const r = simulate(plan);
    const summary = [item.value, listing.value, price.value, ads.value+" ads", stock.value].join(" · ");
    const row = (label,value)=>el("div",{class:"shop-row"},label,el("strong",null,value));
    const delta = previous && r.contribution - previous.contribution;
    results.replaceChildren(
      el("h2",null,"Weekly contribution · "+money(r.contribution)),
      el("small",null,summary),
      el("strong",null,r.contribution >= 150 && !r.missed ? "Goal reached · All demand filled" : "Goal · $150 or more and no missed orders"),
      el("p",null,r.visits+" visits × "+r.rate+"% purchase intent = "+r.demand+" wanted"),
      row("Units sold",r.sold),row("Unfilled demand",r.missed),row("Left in stock",r.remaining),
      row("Sales",money(r.revenue)),row("Goods + shipping",money(-r.expenses)),row("Ads",money(-plan.ads)),
      el("p",null,"After these costs you have "+money(r.contribution)+" before fixed costs. Unsold stock still holds "+money(r.tied)+"."),
      el("strong",null,r.missed ? "Lina’s tip · Try more stock before paying for more visits." :
        r.remaining ? "Lina’s tip · Try less stock. Can you free up cash without losing sales?" :
        "Lina’s tip · You sold exactly what shoppers wanted. Try a smaller ad budget and compare."),
      previous && el("p",null,"Change from last run · "+(delta>0?"+":"")+money(delta),
        el("br"),"Previous · "+money(previous.contribution)+" · "+previous.summary),
      el("button",{class:"btn ghost",onclick:()=>item.focus()},"Adjust listing"));
    previous = {summary, contribution:r.contribution};
    results.hidden = false;
    results.focus();
    results.scrollIntoView({block:"start"});
  }
  const field = (label,input)=>el("label",null,label,input);
  const single = el("section",{class:"shop-lab"},
    el("header",{class:"practice-title"},el("h1",null,"Online Store Simulator"),lina("present")),
    el("p",null,"Launch one product for a week. Aim for $150 in contribution with no missed orders. Practice only · No XP or score changes."),
    el("div",{class:"panel study",onchange:()=>{results.hidden=true;}},
      field("Product",item),cost,field("Listing",listing),field("Price",price),
      field("Ad spend",ads),field("Stock",stock),
      el("details",null,el("summary",null,"How the model works"),
        el("p",null,"These fictional estimates start with 200 visits. Each ad dollar adds two visits. From low to high prices, purchase intent is 8%, 5%, 2% for tees and 6%, 4%, 2% for jackets. A size guide adds one percentage point. Each shopper buys one unit if available. No returns or taxes are modeled.")),
      el("button",{class:"btn primary",onclick:run},"Run week")),results);

  const label = () => {
    const {active,reports}=seasons(app.save);
    return active.length ? "Resume week "+(active.length+1) : reports.length ? "Four-week seasons · Reports" : "Run a four-week season";
  };
  const body = el("div",null,single);
  const toggle = el("button",{class:"btn ghost",onclick:()=>{
    const start = body.firstChild === single;

    body.replaceChildren(start ? seasonPanel(app) : single);
    toggle.textContent = start ? "← One-week practice" : label();
  }},label());
  if (resume) toggle.click();
  return el("div",null,toggle,body);
}
