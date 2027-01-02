import {el,bar} from "./dom.js";
import {profile,milestones} from "../reward/profile.js";
import {weekReport} from "../pack/activity.js";
import {list} from "./mistakes.js";

export function achievementReport(app){
  const courses=profile(app.index,app.save).sort((a,b)=>Number(!!b.scored)-Number(!!a.scored));
  const count=(n,label)=>n+" "+label+(n===1?"":"s");
  const due=list(app).map(m=>m.due);
  for(const pack of app.index){
    const queue=app.save.packs?.[pack.id]?.review;
    if(Array.isArray(queue)) due.push(...queue.map(r=>r?.due));
  }
  const w=weekReport(app.save,app.today(),due);
  const panel=(title,...body)=>el("details",{class:"panel review-notes"},el("summary",null,title),body);
  const small=text=>el("small",null,text);
  return [
    panel("Weekly report · "+count(w.runs,"lesson run"),
      el("p",null,w.start+" – "+w.end+" · Local time"),
      el("p",null,w.runs?count(w.fresh,"first completion")+" · "+count(w.runs-w.fresh,"replay")+" · "+count(w.active,"active day"):"No recorded lessons this week."),
      el("p",null,"Speaking and notebook cards · "+w.due+" due now · "+w.upcoming+" later this week"),
      small("Based on this device’s saved dates. Digital and bonus lesson runs are tracked from v0.90.")),
    panel("Skill profile · "+count(courses.filter(c=>c.scored).length,"course")+" assessed",
      el("p",null,"First answers from the latest scored run of each completed lesson. Speaking self-ratings are excluded."),
      courses.map(c=>el("section",{class:"study"},el("strong",null,c.name),
        c.attempted?[small(c.correct+" / "+c.attempted+" correct · "+count(c.scored,"scored lesson")),
          bar(c.correct,c.attempted,"map-bar",c.name+" accuracy")]:small("Unassessed · No recorded score")))),
    panel("Learning milestones",milestones(courses).map(([name,n,target,unit])=>
      el("section",{class:"study"},el("strong",null,name),
        small((n>=target?"Earned · ":"")+Math.min(n,target)+" / "+target+" "+unit),
        bar(Math.min(n,target),target,"map-bar",name))))
  ];
}
