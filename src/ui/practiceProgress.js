import { practiceProgress } from "../pack/practiceProgress.js";
import { el, bar } from "./dom.js";

export function practiceSummary(app) {
  const {rows,ongoing,next,badge,done,total}=practiceProgress(app.save);
  const open=(item,label,style="ghost")=>el("button",{type:"button",class:"btn wide "+style,
    onclick:()=>app.show(item.screen,item.params)},label);
  const continuing=ongoing.length || next?.active || next?.done;
  return el("section",{class:"practice-summary panel"},
    next ? open(next,"Lina’s pick · "+(continuing?"Resume ":"")+next.title,"primary") :
      el("strong",null,"All tracked activities complete"),
    el("details",null,el("summary",null,"Progress & badges · "+done+" / "+total),
      bar(done,total,"","Advanced practice"),
      el("small",null,"Each completed exercise, visit, case or scenario counts once. Your first four-week online season counts once. Free practice and repeat runs add no extra credit."),
      badge ? el("div",null,el("h3",null,"Next badge · "+badge.title),el("p",null,badge.goal),open(badge,"Practice for this badge"))
        : el("strong",null,"All service and online store badges earned"),
      ongoing.map(r=>open(r,"Resume "+r.title)),
      rows.map(r=>r.done===r.total && !r.active ? el("p",null,"✓ "+r.title+" · "+r.total+" / "+r.total)
        : open(r,r.title+" · "+r.done+" / "+r.total))));
}
