import { el } from "./dom.js";

// Historical examples from the named teaching sources. Shop decisions are fictional.
const examples = [
  ["Nike","4-1","m00003","OpenStax describes the Find Your Greatness campaign as reaching everyday people as well as athletes.",
    "A first-time runner feels out of place. What would you ask first?",
    ["Which elite athlete do you follow?","What would make your first run feel comfortable?"],
    ["That assumes an interest the shopper has not expressed. Ask about their own goal.","This invites the shopper to describe a personal goal before you recommend shoes."]],
  ["Adidas","3-3","m00003","OpenStax uses the collaboration between Adidas and Run-DMC to illustrate how a music community can influence sneaker culture.",
    "A display attracts a crowd. What evidence would support ordering more pairs?",
    ["Compare sizes requested and purchases with similar weeks.","Count photos of the display as sales."],
    ["Demand by size and completed purchases help you judge whether interest translates into sales.","A photo signals attention. Check actual sales and unmet size requests before ordering."]],
  ["Chanel","31-1","m00076","OpenStax uses a hypothetical Chanel handbag buyer to explore how perceived value can include both expected durability and social meaning.",
    "A shopper asks why a bag costs so much. How would you respond?",
    ["Assume they want a status symbol.","Ask which features matter and show verified details."],
    ["A textbook example cannot tell you this shopper’s motives.","Ask first. Show the construction and care information without promising a lifespan."]]
];

export function brandStudies() {
  return el("details",{class:"brand-studies"},el("summary",null,"Brand studies · 3"),
    el("p",null,"The situations below are fictional practice. They do not describe brand policies or affect your score."),
    examples.map(([name,id,module,fact,prompt,options,feedback])=>{
      const answer=el("p",{role:"status"},prompt);
      const buttons=options.map((label,i)=>el("button",{class:"btn ghost wide","aria-pressed":"false",onclick:()=>{
        const reset = buttons[i].getAttribute("aria-pressed")==="true";
        buttons.forEach((b,j)=>b.setAttribute("aria-pressed",String(!reset && i===j)));
        answer.textContent=reset?prompt:feedback[i];
      }},label));
      return el("details",{class:"brand-case",ontoggle:e=>{
        if (!e.currentTarget.open) {
          answer.textContent=prompt;
          buttons.forEach(b=>b.setAttribute("aria-pressed","false"));
        }
      }},el("summary",null,name+" · "+id),el("p",null,fact),
      el("a",{href:"https://github.com/openstax/osbooks-principles-marketing/blob/main/modules/"+module+"/index.cnxml",target:"_blank",rel:"noopener noreferrer"},"OpenStax · Principles of Marketing"),
      el("strong",null,"Practice"),answer,buttons);
    }));
}
