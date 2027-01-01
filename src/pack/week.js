const sims=[
["Affordable Fashion","Move volume without losing margin.",30,15,[58],625,[
["Launch day","Feature full-price tees","Offer $5 off"],
["A lunch queue forms","Open another till","Stay with one cashier"],
["Slow sizes remain","Run a $5 clearance offer","Refresh the rail"],
["Weekend delivery","Receive 10 more tees","Use existing stock"],
["Closing rush","Sell at full price","Offer a final $5 cut"]]],
["Premium Fashion","Balance service time and fitting sales.",120,65,[23],1000,[
["Fitting requests","Book longer sessions","Take walk-ins"],
["A stylist calls in sick","Hire relief","Reduce appointments"],
["Sleeves feel tight","Coach staff on fit","Use a $10 incentive"],
["A group arrives","Add a fitting host","Keep the original schedule"],
["Final appointments","Offer personal styling","Extend walk-in hours"]]],
["Luxury Fashion","Protect client trust with limited stock.",450,230,[13],2600,[
["Collection preview","Invite clients in pairs","Open a public preview"],
["Clients ask about scarcity","Verify edition records","Display only confirmed details"],
["A busy afternoon","Add a private host","Use timed visits"],
["The last display pieces","Keep appointment slots","Open spare slots to visitors"],
["Closing reception","Arrange personal handovers","Offer express collection"]]],
["Regional Management","Balance North and South with transfers.",65,35,[34,18],1190,[
["South expects a crowd","Move six from North to South","Keep local stock"],
["North hosts a street fair","Add a North cashier","Use normal staffing"],
["South has more reservations","Move four from North to South","Keep local stock"],
["North gets a group booking","Move three from South to North","Keep the current allocation"],
["Final trading day","Add regional relief","Use normal staffing"]]]];
// Daily potential unit sales, additional fee, guest and team score changes, discount, receipt or transfer.
const plans=[
[[[9,0,1,1],[13,0,4,-4,5]],[[13,35,5,3],[9,0,-4,-5]],[[12,0,3,-3,5],[8,10,2,1]],[[10,25,1,-2,0,10],[10,0,0,2]],[[10,0,1,1],[15,0,4,-5,5]]],
[[[3,0,6,3],[5,0,-3,-3]],[[5,70,4,4],[3,0,-2,1]],[[4,25,6,2],[5,0,1,-4,10]],[[6,70,5,3],[4,0,-4,-4]],[[4,20,4,1],[6,40,1,-6]]],
[[[2,30,5,2],[4,60,-3,-4]],[[2,30,6,-1],[2,0,1,2]],[[3,110,6,4],[2,0,2,2]],[[2,0,4,1],[3,0,-2,-4]],[[2,60,6,-1],[3,0,0,3]]],
[[[[4,7],20,2,-2,0,6],[[4,7],0,0,1]],[[[9,3],45,5,4],[[6,3],0,-2,-4]],[[[3,7],15,3,-2,0,4],[[3,7],0,0,2]],[[[6,2],12,2,-1,0,-3],[[6,2],0,0,2]],[[[5,5],55,4,5],[[4,4],0,-2,-4]]]];

const ids = ["affordable", "premium", "luxury", "regional"];
export const weeks = sims.map(([title, goal, price, cost, opening, target, days], i) => ({
  id: ids[i], title, goal, price, cost, opening, target,
  difficulty: ["Beginner", "Intermediate", "Advanced", "Expert"][i],
  start: i === 0 ? 84 : 75, guestGoal: i === 2 ? 85 : 75,
  days: days.map(([name,...labels], day) => ({
    name, options: labels.map((label, choice) => {
      const [volume, fee, guests, team, cut = 0, move = 0] = plans[i][day][choice];
      return { label, volume: [volume].flat(), fee, guests, team, cut, move };
    })
  }))
}));

export function record(save, week) {
  const raw = save.simWeeks?.[week.id];
  const valid = a => Array.isArray(a) && a.every(x => x === 0 || x === 1);
  return {
    active: valid(raw?.active) && raw.active.length < 5 ? raw.active : [],
    report: valid(raw?.report) && raw.report.length === 5 ? raw.report : []
  };
}

// Quote the same movement before a choice and in its saved report.
export function movement(stock, option) {
  const {move, label} = option;
  if (stock.length === 1 || !move) return {label, transfer: move};
  const available = stock[move > 0 ? 0 : 1];
  const count = Math.min(available, Math.abs(move));
  const route = move > 0 ? "North to South" : "South to North";
  return {
    label: count ? "Move " + count + " from " + route : "Call the group about alternatives · no stock to transfer",
    transfer: count ? Math.sign(move) * count : 0
  };
}

const score = n => Math.max(0, Math.min(100, n));
export function runWeek(week, picks) {
  const stock = [...week.opening];
  const log = [];
  let guests = week.start, team = week.start, profit = 0, sales = 0;
  for (const pick of picks) {
    const option = week.days[log.length].options[pick];
    const {volume, fee, cut} = option;
    const {transfer, label} = movement(stock, option);
    if (stock.length === 2) {
      stock[0] -= transfer;
      stock[1] += transfer;
    } else stock[0] += transfer;
    let sold = 0, missed = 0;
    const branches = volume.map((base, i) => {
      const requests = base + Number(guests >= 80);
      const units = Math.min(stock[i], requests - Number(team < 72));
      stock[i] -= units;
      sold += units;
      missed += requests - units;
      return {requests, units, left: stock[i]};
    });
    const revenue = sold * (week.price - cut);
    const gain = revenue - week.cost * sold - fee;
    sales += revenue;
    profit += gain;
    guests = score(guests + option.guests - 2*missed);
    team = score(team + option.team);
    log.push({ option, label, branches, transfer, sold, missed, revenue, gain, guests, team });
  }
  return { stock, guests, team, profit, sales, log, success: log.length === 5 && profit >= week.target && guests >= week.guestGoal && team >= 75 };
}
