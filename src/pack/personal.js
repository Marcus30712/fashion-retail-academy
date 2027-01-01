import {activity} from "./activity.js";

export function weekly(save,today) {
  const {days}=activity(save,today,0);
  function period(offset) {
    let runs=0,fresh=0,active=0,start;
    for(let i=offset;i<offset+7;i++){
      start=new Date(Date.parse(today)-i*86400000).toISOString().slice(0,10);
      const day=days[start];
      if(day){active++; runs+=day.runs; fresh+=day.fresh;}
    }
    return {start,active,runs,fresh,repeats:runs-fresh};
  }
  return {current:period(0),previous:period(7)};
}

const formats=new Map([
  ["choice",["Multiple choice","Rule out one option that ignores the customer’s goal."]],
  ["order",["Sequencing","Identify the step that must happen first."]],
  ["truefalse",["True or false","Check every part of the claim against the case."]],
  ["blank",["Missing words","Decide whether the gap needs a process, a role or a measure."]],
  ["match",["Matching","Pair a familiar term first, then compare the closest definitions."]]
]);

export function priorities(entries,today) {
  const groups=new Map();
  for(const m of entries){
    if(!m.due) continue;
    let type;
    try {type=JSON.parse(m.prompt)?.[0];} catch {continue;}
    if(!formats.has(type)) continue;
    const [label,tip]=formats.get(type);
    if(!groups.has(type)) groups.set(type,{label,tip,items:[],due:0});
    const group=groups.get(type);
    group.items.push(m);
    if(m.due<=today) group.due++;
  }
  return [...groups.values()].sort((a,b)=>b.due-a.due||b.items.length-a.items.length);
}
