import { digitalSteps } from "../pack/digitalHelp.js";
import {el,dialog} from "./dom.js";
import {examples,steps} from "../pack/beginner.js";
import {annotated} from "./terms.js";

export function example(lesson) {
  const n=Number(lesson.id.split("-")[0]);
  return el("details",{class:"review-notes everyday"},
    el("summary",null,"Everyday example · Module "+n),
    el("p",null,annotated(lesson,examples[n-1])));
}

export function walkthrough(lesson,item) {
  if(item.type!=="choice") return null;
  const key=lesson.id+":"+lesson.items.indexOf(item);
  const lines=digitalSteps[key] || steps[key] || steps[lesson.id];
  if(!lines) return null;
  return el("button",{type:"button",class:"btn ghost wide worked",onclick:()=>dialog({
    title:"Step by step",cls:"notes-dialog",
    body:[el("strong",null,item.q),el("ol",null,lines.map(s=>el("li",null,s)))],
    buttons:[{label:"Close",kind:"primary"}]
  })},"Show the calculation");
}

export function takeaways(lesson) {
  const list=el("ol",null,lesson.summary.map(s=>el("li",null,annotated(lesson,s))));
  const toggle=el("button",{type:"button",class:"btn ghost wide","aria-expanded":"true",onclick:()=>{
    list.hidden=!list.hidden;
    toggle.textContent=list.hidden?"Show the three points":"Hide and recall";
    toggle.setAttribute("aria-expanded",String(!list.hidden));
  }},"Hide and recall");
  return el("section",{class:"panel summary"},el("h2",null,"Three takeaways"),list,toggle);
}
