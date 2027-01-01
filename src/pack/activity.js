import { isDate } from "../core/rules.js";
import { tracks } from "./tracks.js";
import { levels } from "./roadmap.js";

const core = new Set(levels.flatMap((level,i) => level.modules.flatMap(m =>
  m.lessons.map((_,j) => tracks[i] + "/" + m.id + "-" + (j+1)))));

export function logLesson(save, pack, lesson, today, first) {
  const key = pack + "/" + lesson;
  if (!core.has(key)) return;
  const days = cleanDays(save);
  const day = days[today] || {runs:0, fresh:0};
  days[today] = {runs:day.runs+1, fresh:day.fresh+Number(first)};
  save.lessonDays = days;
}

function cleanDays(save) {
  return Object.fromEntries(Object.entries(save.lessonDays || {}).filter(([date,d]) =>
    isDate(date) && Number.isSafeInteger(d?.runs) && d.runs > 0 &&
    Number.isSafeInteger(d.fresh) && d.fresh >= 0 && d.fresh <= Math.min(core.size,d.runs)));
}

const shift = (date, n) => new Date(Date.parse(date) + n*86400000).toISOString().slice(0,10);

export function activity(save,today,remaining) {
  const days = cleanDays(save);
  const dates = Object.keys(days).filter(d=>d<=today).sort();
  const weekStart = shift(today,-((new Date(today).getUTCDay()+6)%7));
  const sum = (start,field) => dates.filter(d=>d>=start).reduce((s,d)=>s+days[d][field],0);
  const start = shift(today,-27);
  const fresh = sum(start,"fresh");
  const elapsed = dates.length ? Math.min(28,1+(Date.parse(today)-Date.parse(dates[0]))/86400000) : 0;
  return {days, week:sum(weekStart,"runs"), month:sum(today.slice(0,7)+"-01","runs"),
    estimate:remaining && elapsed>=7 && fresh>=3 ? shift(today,Math.ceil(remaining*elapsed/fresh)) : null};
}
