import { tracks } from "./tracks.js";

// Reuse earlier lesson summaries without loading another chapter or unlocking it.
const prerequisites = {
  "5-3":"5-1", "9-3":"5-2", "10-2":"10-1", "12-2":"5-3", "14-3":"5-2",
  "20-2":"5-2", "21-1":"5-3", "21-2":"21-1", "29-2":"29-1", "36-2":"5-1",
  "38-1":"10-1", "39-3":"10-2", "40-1":"4-3", "41-3":"39-2", "43-2":"21-1",
  "44-3":"14-3", "47-1":"21-1", "48-2":"48-1"
};

export function studyPath(index, id) {
  const lessons = tracks.flatMap(key => index.find(p=>p.id===key)?.chapters.flatMap(c=>c.lessons) || []);
  const i = lessons.findIndex(l=>l.id===id);
  if (i < 0) return null;
  const previous = lessons.find(l=>l.id===prerequisites[id]) || lessons[i-1];
  return {previous, next:lessons[i+1]};
}

const traps = {
  "1-1":{"A carton sent to a reseller":"The buyer intends to sell again. Ask who will use the scarf.",
    "A delivery between branches":"Both branches belong to the same business. No customer has bought the scarf."},
  "5-2":{"$4":"That is the saving. Subtract it from the original price before deducting product cost.",
    "$10":"That was the profit at full price. Use the price paid after the markdown."},
  "5-3":{"5":"That divides visits by purchases. UPT starts with items sold.",
    "0.2":"That is the fraction of visits that converted. UPT uses purchases as the denominator."},
  "21-2":{"5 purchases":"A purchase count depends on traffic. The question asks for a difference between rates.",
    "25 percentage points":"25% is the target. Subtract the actual rate to measure the gap."},
  "29-2":{"$720":"That is revenue. Deduct variable costs on all six orders and acquisition cost once.",
    "$270":"You found total contribution before the one-time cost of winning the customer."},
  "39-3":{"Yes, on hand is only 22":"Include the confirmed delivery and subtract commitments before comparing.",
    "Yes, the trigger is 30":"Multiply demand by delivery days first. Add the safety buffer only once."},
  "43-2":{"76.7%":"That gives each store equal weight. Count each order equally instead.",
    "90.0%":"Two stores achieved 90%. Include the smaller store’s orders as well."},
  "48-2":{"$180 more":"That is the extra contribution before paying for the helper and transfer.",
    "$30 less":"Check the original capacity of 18. The combined plan sells six extra units."}
};

export function correction(lesson, item, response) {
  if (item.type === "match") {
    const n = item.pairs.findIndex((p,i)=>p[1] !== item.pairs[response[i]][1]);
    if (n >= 0) return "You paired “"+item.pairs[n][0]+"” with the meaning of “"+item.pairs[response[n]][0]+"”. Compare those two terms.";
  }
  if (item.type === "order") {
    const n = response.findIndex((r,i)=>item.lines[r] !== item.lines[i]);
    if (n >= 0) return "At step "+(n+1)+", “"+item.lines[n]+"” needs to come before “"+item.lines[response[n]]+"”.";
  }
  if (item.type === "blank") {
    const picked = item.chips[response];
    const pair = lesson.items.flatMap(q=>q.pairs || []).find(([word])=>word.toLowerCase()===picked.toLowerCase());
    return pair ? "“"+picked+"” means “"+pair[1]+"” Compare that meaning with the clue in the sentence." :
      "Read the sentence again with “"+picked+"”. Which clue calls for “"+item.chips[item.answer]+"”?";
  }
  if (item.type === "truefalse") return response ?
    "You accepted the claim. Find the detail in the explanation that contradicts it." :
    "You rejected the claim. Check which fact in the case supports it.";
  const picked = item.options?.[response];
  return traps[lesson.id]?.[picked] || "You chose “"+picked+"”. Compare it with the goal: "+lesson.goal;
}

export function clue(item) {
  if (item.type === "order") return "Find the action that needs no earlier step. Then ask what it makes possible.";
  if (item.type === "match") return "Pair the term you recognize first. Look for the difference between the remaining definitions.";
  if (item.type === "blank") return "Read the whole sentence. Is the gap asking for a person, a process or a measure?";
  if (item.type === "truefalse") return "Check each part of the statement against the case. One unsupported condition can change your decision.";
  if (item.options.some(x=>/[0-9]/.test(x))) return "Write down the unit the question asks for. Check the time period and the base before calculating.";
  return "Identify who is making the decision, what they need and which limits must be respected.";
}
