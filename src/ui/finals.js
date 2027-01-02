import { finals, skills } from "../pack/finals.js";
import { el, dialog } from "./dom.js";

export function courseCheck(pack) {
  if (!Object.hasOwn(finals,pack.id)) return null;
  const [title,brief,...rows] = finals[pack.id];
  async function start() {
    const results = [];
    for (const [i,[lesson,question,key,other,why]] of rows.entries()) {
      const options = [key,other].map(label=>({label,value:label}));
      if (Math.random()<0.5) options.reverse();
      const answer = await dialog({title:skills[i]+" · "+(i+1)+"/3",cls:"course-check",
        body:[el("strong",null,title),el("p",null,brief),el("p",null,question)],
        buttons:[...options,{label:"Exit"}]});
      if (!answer) return;
      results.push({lesson,key,why,correct:answer===key});
    }
    const score=results.filter(r=>r.correct).length;
    await dialog({title:"Course check · "+score+"/3",cls:"course-check",
      body:results.map(({lesson,key,why,correct},i)=>el("section",null,
        el("strong",null,skills[i]+(correct?" · 1/1":" · 0/1")),
        el("p",null,key+". "+why),
        !correct && el("p",null,"Lina recommends revisiting lesson "+lesson+"."))),
      buttons:[{label:"Done",kind:"primary"}]});
  }
  return el("details",{class:"panel review-notes"},el("summary",null,"Final course check"),
    el("p",null,"A fictional case with one point each for reasoning, calculation and customer impact. Optional practice. Results are shown once and do not affect XP or progress."),
    el("button",{class:"btn primary wide",type:"button",onclick:start},"Start course check"));
}
