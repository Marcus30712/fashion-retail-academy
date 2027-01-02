import { commerceMath, commerceStudies } from "./commerce.js";
import { solved, drills } from "./math.js";
import { completedCases, studies } from "./studies.js";
import { decisions, history } from "./decisions.js";
import { weeks, record } from "./week.js";
import { serviceReport, tiers } from "./service.js";
import { seasons, seasonAwards } from "./seasons.js";
import { replay } from "./store.js";
import { shifts, runShift } from "./shift.js";

export function practiceProgress(save) {
  const rows = [];
  function add(title, flags, screen, commerce=false, active=-1) {
    const index = active >= 0 ? active : flags.indexOf(false);
    const params = screen==="week" ? {id:weeks[index]?.id} : {index,commerce};
    rows.push({title,done:flags.filter(Boolean).length,total:flags.length,screen,params,active:active>=0});
  }
  const flags = (items, ids) => items.map(item=>ids.includes(item.id));
  add("Retail Math",flags(drills,solved(save)),"math");
  add("Case Studies",flags(studies,completedCases(save)),"studies");
  const {results}=serviceReport(save);
  add("Customer service",results.map(Boolean),"service");
  add(commerceMath.title,flags(commerceMath.drills,commerceMath.solved(save)),"math",true);
  add(commerceStudies.title,flags(commerceStudies.studies,commerceStudies.completedCases(save)),"studies",true);
  const runs=history(save);
  add("Decision Making",decisions.map(d=>runs[d.id]?.length===2),"decisions",false,
    decisions.findIndex(d=>runs[d.id]?.length===1));
  const sims=weeks.map(w=>record(save,w));
  add("Business Simulation",sims.map(s=>!!s.report.length),"week",false,sims.findIndex(s=>s.active.length));
  const {active,best}=seasons(save);
  rows.push({title:"Online Store",done:Number(!!best),total:1,screen:"advanced",
    params:{section:"onlineStore",resume:true}});
  // Restartable runs are separate so restarting cannot lower the completion count.
  const ongoing=[];
  function resume(section,title,n,max,unit) {
    if(n && n<max) ongoing.push({title:title+" · "+unit+" "+(n+1),screen:"advanced",params:{section,resume:true}});
  }
  resume("onlineStore","Online Store",active.length,4,"Week");
  resume("manager","Store Manager",replay(save.storePlans).history.length,4,"Week");
  resume("shift","Harbor Hall",runShift(save.harborShifts).picks.length,shifts.length,"Shift");
  const remaining=rows.filter(r=>r.done<r.total || r.active);
  const next=ongoing[0] || remaining.find(r=>r.active) || remaining.find(r=>r.done) || remaining[0];
  const targets=tiers.map((name,i)=>{
    const missing=results.slice(i*5,i*5+5).map(v=>!v?.every(Boolean));
    const left=missing.filter(Boolean).length;
    return {title:name+" service",goal:left+" perfect visit"+(left===1?"":"s")+" left",left,
      screen:"service",params:{index:i*5+missing.indexOf(true)}};
  }).filter(t=>t.left).sort((a,b)=>a.left-b.left);
  const award=seasonAwards(save).find(a=>!a[2]);
  const store=award && {title:award[0],goal:award[1],screen:"advanced",params:{section:"onlineStore",resume:true}};
  const badge=active.length && store ? store : targets[0] || store;
  return {rows,ongoing,next,badge,done:rows.reduce((n,r)=>n+r.done,0),total:rows.reduce((n,r)=>n+r.total,0)};
}
