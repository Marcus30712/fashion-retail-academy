import { digitalGuides } from "./digitalGuides.js";
import { labs } from "./labs.js";
import { productGuides } from "./products.js";
import { el, bar } from "./dom.js";
import { lina } from "./lina.js";

const button = (label, onclick) => el("button", { type: "button", class: "btn ghost", onclick }, label);
const note = text => el("p", { role: "status" }, text);
const row = (...children) => el("div", { class: "visual-row" }, children);

function journey() {
  const stages = [
    ["Design", "Sketch a relaxed blue T-shirt and check the sleeve fit on a sample."],
    ["Factory", "Cut the fabric and sew the approved design into shirts."],
    ["Shop", "Receive the shirts, check the sizes and display them for sale."],
    ["Shopper", "Try on a shirt and buy it for personal use. This is the retail sale."]
  ];
  const info = note(stages[0][1]);
  const steps = stages.map(([label], i) => button((i + 1) + " · " + label, () => {
    const selected = steps[i].getAttribute("aria-pressed") === "true" ? 0 : i;
    steps.forEach(b => b.setAttribute("aria-pressed", String(b === steps[selected])));
    info.textContent = stages[selected][1];
  }));
  steps[0].setAttribute("aria-pressed", "true");
  return [el("div", { class: "shirt-art", "aria-hidden": "true" }),
    el("div", { class: "visual-flow" }, steps.map((step,i) => [i ? el("span", {"aria-hidden":"true"}, "↓") : null, step])), info];
}

function floor() {
  const rail = el("b", { class: "rail" }, "Rail");
  const route = el("div", { class: "floor-plan" },
    el("span", null, "Fitting rooms"), el("span", null, "Display"),
    el("span", { class: "aisle" }, "↓"), el("span", null, "Bay"),
    el("span", null, "Checkout"), el("span", null, "Exit"), rail);
  const info = note("The rail narrows the aisle. Six shoppers turned back in ten minutes.");
  const move = button("Move rail to bay", () => {
    const clear = route.classList.toggle("clear");
    move.textContent = clear ? "Reset layout" : "Move rail to bay";
    info.textContent = clear ? "The route is clear. Count turnbacks for another ten minutes with similar traffic."
      : "The rail narrows the aisle. Six shoppers turned back in ten minutes.";
  });
  return [route, move, info];
}

function display() {
  const initial = "The polo costs $15. Socks are sold separately.";
  const info = note(initial);
  const toggle = button("Show the outfit total", () => {
    const show = info.textContent === initial;
    info.textContent = show ? "$15 + $4 = $19. Each item still needs its own price label." : initial;
    toggle.textContent = show ? "Show individual prices" : "Show the outfit total";
  });
  return [row(el("div", null, el("div", {class:"shirt-art"}), "Polo · $15"),
    el("div", null, el("div", {class:"sock-art"}), "Socks · $4")),
    toggle, info];
}

function tag() {
  const initial = "Find the blue medium shirt priced at $20 in this practice shop.";
  const info = note(initial);
  const ticket = (size, price) => button([el("small", null, "BLUE TEE"), el("strong", null, "BL-" + size), "$" + price], event => {
    const active = event.currentTarget;
    const reset = active.getAttribute("aria-pressed") === "true";
    tickets.forEach(b => b.setAttribute("aria-pressed", String(!reset && b === active)));
    if (reset) { info.textContent = initial; return; }
    info.textContent = size === "L" ? "L means large. Look for M." : price !== 20 ?
      "The size matches, but the price differs. Check the register before charging." :
      "Correct. BL means blue, M means medium and $20 is the price. Codes vary by shop.";
  });
  const tickets = [ticket("L",20), ticket("M",18), ticket("M",20)];
  tickets.forEach(b => b.setAttribute("aria-pressed", "false"));
  return [info, row(...tickets)];
}

function chart(rows, explanation) {
  return [...rows.map(([name,value,total,unit]) => el("div", {class:"visual-metric"},
    el("strong", null, name + " · " + (unit === "$" ? "$" + value.toLocaleString("en-US") : value + " / " + total)),
    bar(value,total,"",name))), el("details", null, el("summary", null, "How to read this"), el("p", null, explanation))];
}

const coreGuides = [
  ...productGuides,
  ...labs,
  ["foundations","1-3","Follow a shirt","present","Tap each step to trace this shirt from sketch to sale.", journey],
  ["foundations","5-1","Where did the sales go?","notes","Compare each amount with the same $200 in sales.", () =>
    chart([["Sales",200,200,"$"],["Gross profit",120,200,"$"],["Operating profit",70,200,"$"]],
      "Ten shirts at $20 bring in $200. Subtract $80 for the shirts, then $50 for running the shop. That leaves $200 − $80 − $50 = $70 in operating profit.")],
  ["foundations","7-1","Read the price tag","tag","Check both the SKU and the price. Tap a ticket.", tag],
  ["affordable","9-3","Which color had higher sell-through?","think","Compare the share of opening stock sold over one week.", () =>
    chart([["Blue · 60%",24,40],["Sand · 75%",15,20]],"Blue sold more shirts. Sand sold a larger share of its opening stock. No deliveries or returns changed the counts.")],
  ["affordable","11-1","The display table","present","Can a shopper see what each piece costs?", display],
  ["affordable","11-3","Clear the route","busy","Follow the aisle from fitting rooms to checkout.", floor],
  ["management","20-2","Gross margin","notes","What share of net sales remains after product costs?", () =>
    chart([["Net sales",2000,2000,"$"],["Product cost",1200,2000,"$"],["Gross profit",800,2000,"$"]],
      "$800 ÷ $2,000 × 100 = 40% gross margin. The $300 rent is an operating expense, deducted later.")]
];

export const guides = [...coreGuides, ...digitalGuides];

export function guide([,id,title,pose,prompt,build]) {
  const activity = el("div", null, build());
  return el("details", {class:"visual-guide", data:{guide:id}, ontoggle(event) {
    if (!event.currentTarget.open) activity.replaceChildren(...build());
  }},
    el("summary", null, id + " · " + title),
    el("div", {class:"visual-coach"}, lina(pose), el("p", null, prompt)), activity);
}

export function lessonGuide(pack, lesson) {
  return guides.filter(([slug,id]) => slug === pack && id === lesson).map(guide);
}

export function visualLibrary() {
  return el("details", {class:"panel visual-library", ontoggle(event) {
    const library = event.currentTarget;
    if (!library.open) {
      for (const child of library.querySelectorAll(".visual-guide[open]")) child.open = false;
    }
  }}, el("summary", null, "Visual guides · " + guides.length),
    el("p", null, "Explore with Lina. Practice here does not change your scores."),
    el("h3", null, "Digital Commerce · " + digitalGuides.length),
    digitalGuides.map(guide),
    el("h3", null, "Core Academy · " + coreGuides.length),
    [...coreGuides].sort((a,b) => a[1].localeCompare(b[1], "en", {numeric:true})).map(guide));
}
