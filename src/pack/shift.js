// All figures describe a fictional counter. Each option replaces the shift defaults.
export const shifts = [
  { title: "Opening rush", brief: "Fourteen shoppers want a shirt. How will you cover the queue?", demand: 14, options: [
    { label: "Call a trained helper", capacity: 14, fee: 90, team: 4 },
    { label: "Keep the regular crew", team: -4 },
    { label: "Stagger the queue with timed visits", capacity: 12, fee: 35, guests: 3 }
  ] },
  { title: "Premium fittings", brief: "Twelve guests request fittings. Choose how much time to spend with each.", demand: 12, options: [
    { label: "Book longer fittings", capacity: 9, guests: 10, team: 4 },
    { label: "Add a second stylist", capacity: 12, fee: 85, guests: 5 },
    { label: "Offer express fittings", capacity: 12, guests: -5, team: -8 }
  ] },
  { title: "Private preview", brief: "Eight collectors are coming. Your last delivery for the week arrives now. Choose a shipment.", demand: 8, options: [
    { label: "Small delivery", supply: 12, fee: 20, team: 3 },
    { label: "Standard delivery", supply: 24, fee: 60 },
    { label: "Express delivery", supply: 32, fee: 95, team: -4 }
  ] },
  { title: "Two absences", brief: "Two colleagues are out. Twelve customers are due today. Preserve breaks in every plan.", demand: 12, options: [
    { label: "Reduce appointments", capacity: 7, team: 7, guests: 3 },
    { label: "Bring in relief staff", capacity: 12, fee: 110, team: 5 },
    { label: "Move the manager to the floor", capacity: 10, team: -7 }
  ] },
  { title: "Closing weekend", brief: "Ten shoppers plan to buy at $50. A promotion could attract more. Unsold stock carries forward.", demand: 10, options: [
    { label: "Keep regular prices", team: 3 },
    { label: "Promote at $45", price: 45, demand: 14, capacity: 14, team: -5 },
    { label: "Host a styling event", demand: 13, capacity: 13, fee: 75, guests: 7, team: -3 }
  ] }
];

const clamp = n => Math.min(100, Math.max(0, n));
export function runShift(history) {
  const picks = Array.isArray(history) && history.length <= shifts.length &&
    history.every(n => Number.isInteger(n) && n >= 0 && n < 3) ? history : [];
  let stock = 32, sales = 0, profit = 0, guests = 80, team = 80;
  const log = [];
  for (const [i, pick] of picks.entries()) {
    const shift = shifts[i];
    const option = shift.options[pick];
    const { demand = shift.demand, capacity = 10, price = 50, fee = 0, supply = 0 } = option;
    stock += supply;
    const sold = Math.min(stock, demand, capacity);
    const missed = demand - sold;
    const gain = sold * (price - 20) - 140 - fee;
    const reason = missed ? (stock < capacity ? "stock" : stock === capacity ? "stock and staffing" : "staffing") : "";
    stock -= sold;
    sales += sold * price;
    profit += gain;
    guests = clamp(guests + (option.guests || 0) + (missed ? -2 * missed : 2));
    team = clamp(team + (option.team || 0));
    log.push({ label: option.label, sold, missed, gain, reason, price, fee, stock });
  }
  const finished = picks.length === shifts.length;
  const success = finished && profit >= 600 && guests >= 75 && team >= 75;
  return { picks, stock, sales, profit, guests, team, log, finished, success };
}
