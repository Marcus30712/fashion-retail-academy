import { el } from "./dom.js";
import { lina } from "./lina.js";

const fmt = n => n.toLocaleString("en-US", { maximumFractionDigits: 2 });
export const metrics = [
  ["Sales target", "Actual sales", "Sales goal", [8400, 10000], "%", (a,b) =>
    a < b ? "You need " + fmt(b-a) + " more in sales. Divide that gap by the remaining shifts to set a shift goal."
      : "Goal reached. Check whether discounts reduced your gross margin."],
  ["Conversion rate", "Visits with a purchase", "Total visits", [30,120], "%", (a,b) =>
    fmt(b-a) + " visits ended without a purchase. Check for missing sizes before changing your pitch.", "bounded"],
  ["Average transaction value (ATV)", "Sales amount", "Transactions", [2400,40], "", () =>
    "This is the average spend per transaction in your currency. Compare units per transaction to see whether basket size explains a change.", "transactions"],
  ["Units per transaction (UPT)", "Units sold", "Purchase transactions", [64,40], "", () =>
    "This is the average number of items in a purchase. Try showing a matching piece and compare with a similar shift.", "units"],
  ["Gross margin", "Cost of goods sold", "Net sales", [60,100], "%", (a,b) =>
    a > b ? "Sales did not cover product cost. Check markdowns and landed costs."
      : fmt(b-a) + " remains after product cost, before operating expenses. Check this amount before offering a discount.", "difference"],
  ["Discount rate", "Sale price", "Original price", [75,100], "%", (a,b) =>
    "The shopper saves " + fmt(b-a) + " per item. Compare the sale price with cost before extending the offer.", "discount"],
  ["Inventory turnover", "Cost of goods sold", "Average inventory at cost", [12000,3000], "×", () =>
    "This shows how many times average stock turned over during the period. Compare equal periods and check for stockouts."],
  ["Sell-through", "Units sold from this batch", "Units received in this batch", [52,80], "%", (a,b) =>
    fmt(b-a) + " units remain if there were no other stock movements. Check which sizes remain before reordering.", "bounded"]
];

// Scale both inputs equally and round the exact ratio once, half away from zero.
function roundedRatio(values, diff, unit) {
  const [a,b] = values.map(v => {
    const [whole, fraction = ""] = v.split(/[.,]/);
    return BigInt(whole + fraction.padEnd(2, "0"));
  });
  const numerator = (diff ? b-a : a) * (unit === "%" ? 10000n : 100n);
  const magnitude = numerator < 0n ? -numerator : numerator;
  const hundredths = (2n * magnitude + b) / (2n * b);
  const tail = String(hundredths % 100n).padStart(2, "0").replace(/0+$/, "");
  return (numerator < 0n && hundredths ? "-" : "") + fmt(hundredths / 100n) + (tail ? "." + tail : "");
}

export function calculate(metric, values) {
  const [,first,second,,unit,,mode] = metric;
  const counts = mode === "bounded" || mode === "units";
  for (const [i, raw] of values.entries()) {
    const whole = counts || (mode === "transactions" && i === 1);
    const valid = whole ? /^\d+$/ : /^\d+(?:[.,]\d{1,2})?$/;
    if (!valid.test(raw) || raw.length > 15)
      return { error: [first, second][i] + (whole ? " needs a whole number." : " needs a non-negative amount with up to two decimals. Omit thousands separators.") };
  }
  const [a,b] = values.map(v => Number(v.replace(",", ".")));
  if (!b) return { error: second + " must be greater than zero." };
  if ((mode === "bounded" || mode === "discount") && a > b)
    return { error: first + " cannot exceed " + second.toLowerCase() + "." };
  if (mode === "units" && a < b) return { error: "Each purchase must include at least one unit." };
  const diff = mode === "difference" || mode === "discount";
  return { result: roundedRatio(values, diff, unit) + unit,
    formula: (diff ? "(" + fmt(b) + " − " + fmt(a) + ")" : fmt(a)) + " ÷ " + fmt(b) + (unit === "%" ? " × 100" : ""),
    tip: metric[5](a,b) };
}

export function calculator() {
  const select = el("select", { "aria-label": "Retail metric" }, metrics.map(([name]) => el("option", null, name)));
  const form = el("form", { class: "study", autocomplete: "off" });
  function show() {
    const metric = metrics[select.selectedIndex];
    const output = el("div", { role: "status" });
    const fields = metric.slice(1,3).map((name,i) => el("label", null, name,
      el("input", { inputmode: "decimal", maxlength: 15, placeholder: "e.g. " + metric[3][i] })));
    const inputs = fields.map(f => f.querySelector("input"));
    function run() {
      const { error, result, formula, tip } = calculate(metric, inputs.map(i => i.value.trim()));
      if (error) output.replaceChildren(error);
      else output.replaceChildren(lina("present"), el("strong", null, result), el("div", null, formula), el("p", null, "Lina · " + tip));
    }
    form.onsubmit = e => { e.preventDefault(); run(); };
    form.oninput = () => output.replaceChildren();
    form.replaceChildren(el("p", { class: "muted" }, metric[0] === "Sell-through" ? "Count sales from this delivery only. For an opening-stock exercise with no deliveries or returns, use opening units as the batch." : "Use one period and currency. Omit thousands separators. Results round to two decimals."),
      ...fields, el("button", { type: "submit", class: "btn primary wide" }, "Calculate"),
      el("button", { type: "button", class: "btn ghost wide", onclick: () => {
        inputs.forEach((field,i) => field.value = metric[3][i]);
        run();
      } }, "Try an example"), output);
  }
  select.onchange = show;
  show();
  return el("details", { class: "panel calculator" }, el("summary", null, "Retail Calculator"), select, form);
}
