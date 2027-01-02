import { trade, score } from "./onlineStore.js";

// Replay only bounded decisions, never imported totals.
function replay(plans, complete) {
  if (!Array.isArray(plans) || (complete ? plans.length !== 4 : plans.length > 3)) return [];
  const weeks = [];
  for (const plan of plans) {
    if (!plan || ![0,1].includes(plan.product) || ![0,1,2].includes(plan.tier) ||
        ![0,8,16,24,32].includes(plan.buy) || ![0,50,100].includes(plan.ads) ||
        !["Search","Social"].includes(plan.channel) || typeof plan.guide !== "boolean" ||
        typeof plan.express !== "boolean") return [];
    weeks.push(trade(weeks,plan));
  }
  return weeks;
}

export function seasons(save) {
  const data = save.storeSeasons;
  const reports = Array.isArray(data?.reports) ?
    data.reports.slice(0,10).map(p=>replay(p,true)).filter(w=>w.length) : [];
  const best = replay(data?.best,true);
  return {active:replay(data?.active,false), reports, best:best.length ? best : reports[0],
    filled:data?.filled === true};
}

function plans(weeks) {
  return weeks.map(({product,tier,buy,ads,channel,guide,express})=>
    ({product,tier,buy,ads,channel,guide,express}));
}

export function checkpoint(save,weeks) {
  const record = seasons(save);
  if (weeks.length === 4) {
    const result = score(weeks);
    record.reports.unshift(weeks);
    if (!record.best || result.contribution > score(record.best).contribution) record.best=weeks;
    if (!result.missed && result.sold) record.filled=true;
  }
  return {...save,storeSeasons:{active:weeks.length===4?[]:plans(weeks),
    reports:record.reports.slice(0,10).map(plans),best:plans(record.best || []),filled:record.filled}};
}

export function seasonAwards(save) {
  const {best,filled}=seasons(save);
  return [
    ["Store Operator","Complete a four-week season",!!best],
    ["Margin Maker","Earn at least $400 in seasonal contribution",!!best && score(best).contribution>=400],
    ["Demand Matcher","Fill all demand across four weeks",filled]
  ];
}

// An invalid import must not silently remove a saved week, report or award.
export function validSeasons(data) {
  if (!data || !Array.isArray(data.active) || !Array.isArray(data.reports) ||
      data.reports.length>10 || !Array.isArray(data.best) || typeof data.filled!=="boolean") return false;
  const consistent = plans => plans.every(p=>p?.product===plans[0]?.product);
  if (!consistent(data.active) || replay(data.active,false).length!==data.active.length) return false;
  if (!data.reports.length) return !data.best.length && !data.filled;
  const best = replay(data.best,true);
  if (!best.length || !consistent(data.best)) return false;
  const high = score(best).contribution;
  return [data.best,...data.reports].every(plans=>{
    const weeks = replay(plans,true);
    if (!weeks.length || !consistent(plans)) return false;
    const result = score(weeks);
    return result.contribution<=high && (data.filled || result.missed>0);
  });
}
