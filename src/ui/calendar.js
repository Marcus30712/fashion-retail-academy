import { el, mount } from "./dom.js";
import { activity } from "../pack/activity.js";

export function calendar(app, remaining) {
  const today = app.today();
  const {days, week, month, estimate} = activity(app.save,today,remaining);
  const now = new Date(today);
  let offset = 0;
  const grid = el("div",{class:"month-grid"});
  const title = el("strong",{"aria-live":"polite"});
  const arrow = (n,label) => el("button",{class:"btn ghost","aria-label":label,onclick:()=>{offset+=n; draw();}},n<0?"‹":"›");
  const prev = arrow(-1,"Previous month"), next = arrow(1,"Next month");
  const earliest = Object.keys(days).sort()[0] || today;
  function draw() {
    const first = new Date(Date.UTC(now.getUTCFullYear(),now.getUTCMonth()+offset,1));
    const monthKey = first.toISOString().slice(0,7);
    title.textContent = first.toLocaleString("en",{month:"long",year:"numeric",timeZone:"UTC"});
    prev.disabled = monthKey <= earliest.slice(0,7);
    next.disabled = offset === 0;
    const length = new Date(Date.UTC(first.getUTCFullYear(),first.getUTCMonth()+1,0)).getUTCDate();
    mount(grid, Array.from("MTWTFSS",d=>el("small",null,d)),
      Array.from({length:(first.getUTCDay()+6)%7},()=>el("span")),
      Array.from({length},(_,i)=>{
        const date = monthKey+"-"+String(i+1).padStart(2,"0");
        const count = days[date]?.runs || 0;
        return el("span",{class:count?"studied":"", "aria-current":date===today?"date":null},
          String(i+1),el("span",{class:"sr"}," · "+count+" lessons"));
      }));
  }
  draw();
  return el("section",{class:"panel study activity-calendar"},
    el("h2",null,"Core lesson activity"),
    el("strong",null,"This week · "+week+"   /   This month · "+month),
    el("div",{class:"calendar-nav"},prev,title,next),grid,
    el("small",null,"Highlighted days include replays. Weeks start Monday. Tracking starts with your first core lesson after this update."),
    remaining ? el("p",null,estimate ? "Estimated finish · "+estimate+". Based on new core lessons over up to 28 days." :
      "Finish at least three new core lessons in the last 28 days and track at least seven days to estimate your finish.") : null);
}
