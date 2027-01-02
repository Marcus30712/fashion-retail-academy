import { el } from "./dom.js";

// Each diagram returns fresh controls when reopened, just like the core guides.
function explore(layout, initial, rows, art = null) {
  const info = el("p", {role:"status"}, initial);
  const controls = rows.map(([label, explanation, value], i) =>
    el("button", {type:"button", class:"btn ghost", "aria-pressed":"false", onclick() {
      const selected = controls[i].getAttribute("aria-pressed") === "true" ? -1 : i;
      controls.forEach((node, n) => node.setAttribute("aria-pressed", String(n === selected)));
      info.textContent = selected < 0 ? initial : explanation;
    }}, label, value != null && el("span", {class:"ec-scale", "aria-hidden":"true"},
      el("span", {style:{width:value + "%"}}))));
  return [el("div", {class:"ec-diagram " + layout}, art, controls), info];
}

function variants() {
  const rows = [];
  for (const [color, code] of [["Navy","N"],["Sand","S"]]) {
    for (const size of ["S","M","L"]) {
      rows.push([color + " " + size, "T-" + code + "-" + size + " · Tide, " + color + ", size " + size +
        ". Stock is tracked separately for this combination."]);
    }
  }
  return explore("ec-grid", "Two colors × three sizes = six SKUs. Each row is one color. Tap a tile again to reset.", rows);
}

export const digitalGuides = [
  ["ec-operations","EC07.1","Build a SKU grid","measure","Find the code for a navy medium tee.",variants],
  ["ec-operations","EC08.1","Inspect a product page","tag","What should you check before adding this tee?", () =>
    explore("ec-product","Check the photo, selected option and measurements together.",[
      ["Tide tee · $24","The title identifies the style. Check that the cart keeps the selected option’s price."],
      ["Navy · M","The photo and stock message should match navy medium, SKU T-N-M."],
      ["Size guide · 52 cm","This is flat chest width from seam to seam. Compare a favorite tee measured the same way."],
      ["Add to cart","Verify color, size, availability and price. Adding a tee does not confirm an order."]
    ], el("div", {class:"shirt-art", "aria-hidden":"true"}))],
  ["ec-foundations","EC03.3","Read a conversion funnel","notes","Where did the most visits drop out?", () =>
    explore("ec-funnel","Each bar uses the same 80 product visits as its base.",[
      ["Product page · 80","All 80 visits reached this page. Each visit counts once at each step.",100],
      ["Added to cart · 20","60 visits stopped before adding the tee. That is the biggest loss by count. Check fit information.",25],
      ["Purchased · 8","12 cart visits stopped before purchase. Overall conversion is 8 ÷ 80 = 10%.",10]
    ])],
  ["ec-foundations","EC06.2","Track a split order","present","The tee arrived. Where is the belt?", () =>
    explore("ec-split","Follow one order into two parcels. Select a branch to check its status.",[
      ["Order TL30","One purchase contains a tee and a belt. Two tracking numbers still represent one order."],
      ["↙ Tee · T8","Parcel A was delivered. Its status only covers the tee."],
      ["↘ Belt · B9","Parcel B is in transit. Share the B9 update before arranging a replacement."]
    ])],
  ["ec-growth","EC16.3","Trace the ad budget","think","How can 4× return on ad spend still leave a loss?", () =>
    explore("ec-costs","Compare each amount with $400 of credited revenue. The last two bars show what remains and what the ads cost.",[
      ["Credited sales · $400","$400 in revenue ÷ $100 in ads = 4× ROAS. This ratio leaves out product and delivery costs.",100],
      ["Other variable costs · $320","These costs absorb 80% of sales before paying for ads.",80],
      ["Left before ads · $80","$400 − $320 = $80 available to cover advertising.",20],
      ["Advertising · $100","$80 − $100 = −$20 contribution. Review costs before increasing spend.",25]
    ])],
  ["ec-omnichannel","EC22.3","Release a hold once","notes","What happens if the same cancellation arrives twice?", () =>
    explore("ec-stock","Five tees stay on the shelf. The bars show units available for new orders.",[
      ["Two holds · 3 available","Five physical units minus two active holds leaves three sellable units.",60],
      ["Release A · 4 available","One cancelled hold frees one unit. Hold B is still active.",80],
      ["Repeat A · 4 available","The same reference was already released. Adding it again would promise a tee reserved for B.",80]
    ])]
];
