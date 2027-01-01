import {el,mount,bar,icon} from "./dom.js";
import {lina} from "./lina.js";

const button=(label,onclick,kind="ghost")=>el("button",{type:"button",class:"btn "+kind,onclick},label);
const p=text=>el("p",null,text);

export function tutorialButton(finish) {
  return button("Take a tour with Lina",()=>openTour(finish),"ghost wide tour-trigger");
}

// All practice state belongs to this dialog and is discarded on close.
function openTour(finish) {
  const box=el("dialog",{class:"academy-tour","aria-labelledby":"tour-title"});
  const content=el("section",{class:"tour-body"});
  const next=button("Next",()=>move(1),"primary");
  const back=button("Back",()=>move(-1));
  const skip=button("Skip",()=>box.close(),"tour-skip");
  const counter=el("strong",null);
  let index=0;
  const term=el("details",{class:"review-notes"},
    el("summary",{class:"inline-term"},"Retail"),
    p("Selling directly to people who will use the product or give it as a gift."));
  const feedback=el("p",{role:"status"},"Practice only. Your score and XP stay the same.");
  const choices=["A scarf for a friend","Scarves to resell"].map((label,i)=>button(label,()=>{
    choices.forEach((node,n)=>node.setAttribute("aria-pressed",String(i===n)));
    feedback.textContent=i?"The buyer plans to sell again. Try the gift instead.":"Correct! A gift is for personal use. Read the explanation before moving on.";
  }));
  const tabs=[["Learn","book","Open Study tools & progress for My progress, the glossary and your mistake notebook."],
    ["Advanced","star","Find Retail Math, Visual guides and store simulations. Use the topic filter to narrow the list."],
    ["Badges","badge","Check what you’ve earned and which milestones to work toward."],
    ["Settings","gear","Change your daily XP goal, export progress or replay this tour under Learning."]];
  const hint=el("p",{role:"status"},tabs[0][2]);
  const nav=tabs.map(([label,glyph,text],i)=>button([icon(glyph),label],()=>{
    nav.forEach((node,n)=>node.setAttribute("aria-pressed",String(i===n)));
    hint.textContent=text;
  }));
  nav.forEach((node,i)=>node.setAttribute("aria-pressed",String(i===0)));
  const pages=[
    ["wave","Find your next lesson","On Learn, the green card shows where to begin. Tap Start the first lesson or Continue.",
      el("div",{class:"tour-cover"},el("small",null,"SAMPLE LESSON · 1-1"),el("strong",null,"What Is Retail?"),"About 6 min · 5 questions + speaking")],
    ["notes","Look up a term","Tap a dotted word in your notes for its meaning. Try the word below.",
      el("div",null,term,p("Use Next to turn the page. Close and reopen a visual guide to reset it."))],
    ["think","Try a question","Which purchase is a retail sale? Tap either answer to see why.",
      el("div",{class:"tour-choices"},choices,feedback)],
    ["present","Explore the four tabs","Try these sample tabs to see what each one does.",
      el("div",null,el("div",{class:"tour-tabs"},nav),hint)],
    ["joy","Ready to learn","In a lesson, choose an answer and tap Check. For speaking practice, say your answer aloud, reveal the example and rate yourself.",
      p("Progress stays in this browser. Export a backup in Settings before changing devices. You can replay this tour there anytime.")]
  ];
  function move(delta) {
    if(index+delta===pages.length){
      box.close();
      finish?.();
      return;
    }
    index+=delta;
    const [pose,title,body,demo]=pages[index];
    counter.textContent="Lina’s tour · "+(index+1)+" / "+pages.length;
    back.disabled=index===0;
    skip.textContent=index===pages.length-1?"Close":"Skip";
    next.textContent=index<pages.length-1?"Next":finish?"Go to Learn":"Finish";
    const heading=el("h2",{id:"tour-title",tabindex:"-1"},title);
    mount(content,bar(index+1,pages.length,"","Tour progress"),lina(pose),heading,p(body),demo);
    box.scrollTop=0;
    if(box.open) heading.focus({preventScroll:true});
  }
  box.append(el("header",null,counter,skip),content,el("footer",null,back,next));
  box.addEventListener("close",()=>box.remove(),{once:true});
  document.body.append(box);
  move(0);
  box.showModal();
  content.querySelector("h2").focus({preventScroll:true});
}
