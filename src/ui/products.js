import { el } from "./dom.js";

// Original line diagrams. The button labels provide the accessible names.
function drawing(path, garment = false) {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", "0 0 64 64");
  svg.setAttribute("aria-hidden", "true");
  const shape = document.createElementNS(ns, "path");
  shape.setAttribute("d", path);
  shape.setAttribute("fill", garment ? "var(--accent-soft)" : "none");
  shape.setAttribute("stroke", "currentColor");
  shape.setAttribute("stroke-width", "2.4");
  shape.setAttribute("stroke-linejoin", "round");
  svg.append(shape);
  return svg;
}

function explore(options, initial, garment = false) {
  const response = el("p", {role:"status"}, initial);
  const buttons = options.map(([label, path, text]) => el("button", {
    type:"button", class:"btn ghost", "aria-pressed":"false",
    onclick(event) {
      const selected = event.currentTarget.getAttribute("aria-pressed") !== "true";
      for (const b of buttons) b.setAttribute("aria-pressed", String(selected && b === event.currentTarget));
      response.textContent = selected ? text : initial;
    }
  }, path ? drawing(path, garment) : null, label));
  return [el("div", {class:"product-grid"}, buttons), response];
}

function categories() {
  return explore([
    ["Cardigan", "M24 7L13 12 4 44 13 47 19 29 18 56H46L45 29 51 47 60 44 51 12 40 7 32 24Z M32 24V56 M19 50H45", "Apparel · A knitted top that opens at the front. Try it over a shirt to check room for layering."],
    ["Trainer", "M6 27Q15 32 23 21L42 35 55 38Q61 39 60 49H5Z M5 43H60 M23 32L29 26 M30 36L36 31", "Footwear · A trainer is an athletic shoe. Ask about the activity and check comfort while walking."],
    ["Tote", "M12 23H52L56 55H8Z M22 29V17A10 10 0 0 1 42 17V29 M10 49H54", "Accessories · A tote complements an outfit. Check whether its straps fit over the shopper’s coat."]
  ], "Choose an item to see its department and a fitting tip.", true);
}

function fibers() {
  return explore([
    ["Cotton", null, "Cotton absorbs moisture and may dry slowly. For a summer shirt, compare fabric weight and airflow too."],
    ["Wool", null, "Wool can trap warm air. Check the label before washing because heat and agitation can shrink some wool garments."],
    ["Linen", null, "Linen comes from flax. It absorbs moisture and creases easily. Ask how the shopper feels about a rumpled look."],
    ["Polyester", null, "Polyester absorbs little water into the fiber and often dries quickly. Check the fabric structure before promising breathability."]
  ], "Compare fibers. A knit is a way of making fabric. Both cotton and polyester can be knitted.");
}

function care() {
  return explore([
    ["Tub", "M5 12L13 51H51L59 12 M8 24Q14 18 20 24T32 24T44 24T56 24", "Washing · A tub represents washing. Look for the temperature and any bars indicating a gentler cycle."],
    ["Triangle", "M32 7L5 55H59Z M6 7L58 57 M58 7L6 57", "Do not bleach · The cross rules out all bleach, including oxygen bleach."],
    ["Dryer", "M10 10H54V54H10Z M50 32A18 18 0 1 1 14 32A18 18 0 1 1 50 32 M4 4L60 60 M60 4L4 60", "Do not tumble dry · Check the rest of the label for instructions on drying flat or hanging."]
  ], "These are simplified examples. Follow the full label on the actual garment, especially for blends and trims.");
}

function fit() {
  const trousers = (left, right) =>
    "M16 5H48L" + right + " 58H35L32 23 29 58H" + left + "Z M16 12H48 M32 12V20";
  return explore([
    ["Tapered", trousers(20,44), "The leg narrows toward the ankle. Check calf room when the shopper sits."],
    ["Straight", trousers(16,48), "The outer leg falls straight. Check the waist and thigh fit separately."],
    ["Wide", trousers(5,59), "The leg opens into a wider hem. Check the length with the shoes the shopper plans to wear."]
  ], "Silhouette describes the outline. Fit describes how a specific garment sits and moves on the body.", true);
}

function pitch() {
  return explore([
    ["Promise a perfect fit", null, "Try again. A design detail cannot guarantee comfort. Invite Kim to test the reach."],
    ["Show the pleat", null, "Good choice. Try saying “The back pleat opens as you reach. Would you like to try lifting your arms in the jacket?”"],
    ["Claim local fabric", null, "Try again. The card confirms where the jacket was sewn. It gives no evidence about where the fabric was woven."]
  ], "The maker confirms a back pleat for movement and sewing in Porto. Choose a response, then explain the benefit aloud.");
}

export const productGuides = [
  ["foundations","1-2","Compare trouser shapes","measure","Tap a silhouette. What would you check in the fitting room?",fit],
  ["foundations","3-1","Find the department","present","Where would you take a shopper looking for each item?",categories],
  ["foundations","3-2","Compare four fibers","notes","Fiber content is one clue. Construction and finish also matter.",fibers],
  ["foundations","3-2","Read a care label","tag","Which symbol rules out tumble drying?",care],
  ["premium","25-3","Explain a feature","think","Kim needs to reach an overhead luggage rack. How would you describe this jacket?",pitch]
];
