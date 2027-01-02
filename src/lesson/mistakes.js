import { nextDay, isDate } from "../core/rules.js";

export function entries(save) {
  return Array.isArray(save.mistakes) ? save.mistakes.filter(m =>
    m && typeof m.pack === "string" && typeof m.lesson === "string" &&
    Number.isInteger(m.index) && m.index >= 0 && typeof m.topic === "string" &&
    typeof m.prompt === "string" && [0,1,2,3].includes(m.stage) &&
    (m.stage === 3 ? m.due === null : typeof m.due === "string" && isDate(m.due))) : [];
}

export function prompt(item) {
  return JSON.stringify([item.type, item.q, item.text, item.customer, item.concept]);
}

// A legacy notebook entry proves at least one miss, never an exact history.
const count = value => Number.isSafeInteger(value) && value>0 ? value : 0;
export const misses = m => Math.max(1,count(m.misses));

function lapse(m,today) {
  return {...m, stage:0, due:nextDay(today), lastMiss:today,
    misses:misses(m) + Number(m.lastMiss !== today), partial:m.partial || !count(m.misses)};
}

export function recordMiss(save, pack, lesson, index, item, today) {
  const all=entries(save);
  const same=m=>m.pack===pack && m.lesson===lesson && m.index===index;
  const key=prompt(item);
  const old=all.find(m=>same(m) && m.prompt===key);
  const state=old ? lapse(old,today) : {stage:0,due:nextDay(today),lastMiss:today,misses:1};
  return {...save,mistakes:[...all.filter(m=>!same(m)),{...state,pack,lesson,index,
    topic:item.concept || lesson,question:item.q || item.text || item.customer,prompt:key}]};
}

export function reviewAnswer(save, entry, correct, today) {
  const mistakes = entries(save).map(m => {
    if (m !== entry || !m.due || m.due > today) return m;
    const first = typeof m.firstRecall === "boolean" && isDate(m.firstDate);
    const outcome = {...m, firstRecall:first ? m.firstRecall : correct,
      firstDate:first ? m.firstDate : today, lastRecall:correct, lastDate:today};
    if (!correct) return lapse(outcome,today);
    const stage = m.stage + 1;
    let due = today;
    for (let i = 0; i < [1,3,7,0][stage]; i++) due = nextDay(due);
    return {...outcome, stage, due:stage === 3 ? null : due};
  });
  return { ...save, mistakes };
}

// Overdue work comes first. At equal due dates prioritize recurring misses.
export function priority(a,b) {
  return (a.due || "z").localeCompare(b.due || "z") || misses(b)-misses(a) || a.stage-b.stage;
}

export function focusGroups(items,today) {
  const groups=new Map();
  for(const m of items.filter(m=>m.due).sort(priority)) {
    const key=JSON.stringify([m.pack,m.topic]);
    if (!groups.has(key)) groups.set(key,{pack:m.pack,topic:m.topic,open:[],due:[],repeated:0});
    const group=groups.get(key);
    group.open.push(m);
    if (m.due<=today) group.due.push(m);
    if (misses(m)>1) group.repeated++;
  }
  return [...groups.values()].sort((a,b)=>priority(a.open[0],b.open[0]) ||
    b.due.length-a.due.length || b.repeated-a.repeated);
}

export function recallChange(items) {
  const pairs=items.filter(m=>isDate(m.firstDate) && isDate(m.lastDate) && m.firstDate<m.lastDate &&
    typeof m.firstRecall==="boolean" && typeof m.lastRecall==="boolean");
  return {total:pairs.length,first:pairs.filter(m=>m.firstRecall).length,
    latest:pairs.filter(m=>m.lastRecall).length};
}
