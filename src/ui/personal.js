import {el,dialog} from "./dom.js";
import {lessonChapter} from "../appstate.js";
import {weekly,priorities} from "../pack/personal.js";
import {list} from "./mistakes.js";
import {lina} from "./lina.js";
import {replay,results} from "../pack/store.js";
import {tracks} from "../pack/tracks.js";

export function lessonNotes(app,name,id) {
  const pack=app.index.find(p=>tracks.includes(p.id)&&lessonChapter(p,id));
  if(!pack) return el("p",null,name+" · Lesson "+id);
  const btn=el("button",{type:"button",class:"btn wide ghost",onclick:async()=>{
    btn.disabled=true;
    try {
      const r=await app.loadChapter(pack,lessonChapter(pack,id).id);
      const lesson=r.ok && r.chapter.lessons.find(l=>l.id===id);
      if(!btn.isConnected) return;
      await dialog({cls:"notes-dialog",title:lesson?lesson.title:"Lesson unavailable",
        body:lesson?lesson.cards.map(c=>el("p",null,c.say)):"Reconnect and try again.",
        buttons:[{label:"Close",kind:"primary"}]});
    } finally {btn.disabled=false;}
  }},name+" · Read lesson "+id);
  return btn;
}

export function personal(app,focus) {
  const today=app.today();
  const {current:c,previous:p}=weekly(app.save,today);
  const groups=priorities(list(app),today);
  const top=groups[0];
  const state=replay(app.save.storePlans);
  const {scores,safe}=results(state);
  const area=state.history.length===4 && scores.filter(([,n,max])=>n<max)
    .sort((a,b)=>a[1]/a[2]-b[1]/b[2])[0];
  const tip=!safe?"Review store safety before your next shift."
    :top?top.label+" · "+top.tip
    :area?"Revisit "+area[0].toLowerCase()+" before your next simulation."
    :focus?"Revisit "+focus.topic+" and explain one decision in your own words."
    :c.fresh?"Recall one example from a new lesson without looking at your notes."
    :"Finish a core lesson to build your weekly report.";
  return el("details",{class:"panel review-notes",id:"weekly-report"},
    el("summary",null,"Lina’s weekly report · "+c.active+"/7 days"),
    el("section",{class:"study learning-report"},
      el("div",null,lina("notes"),el("strong",null,"My next step"),el("p",null,tip)),
      el("strong",null,c.start+" – "+today),
      el("p",null,c.runs+" core lesson completions · "+c.fresh+" new · "+c.repeats+" repeats"),
      el("small",null,"Previous 7 days · "+p.active+" active days · "+p.runs+" completions. Based on recorded core lessons only."),
      !safe?lessonNotes(app,"Safety","22-2"):area?lessonNotes(app,"Store Manager · "+area[0],area[3]):null,
      el("strong",null,"Open mistakes by question type"),
      el("small",null,"All dates · Due first, then largest backlog. Early practice won’t advance your schedule."),
      !top?el("p",null,"No open questions to review."):null,
      groups.map(g=>{
        const queue=g.items.slice(0,Math.min(3,g.due||g.items.length));
        return el("div",{class:"study"},el("b",null,g.label+" · "+g.items.length+" open · "+g.due+" due"),
          el("button",{class:"btn wide ghost",type:"button",onclick:()=>app.show("mistakes",{queue})},
            (g.due?"Review ":"Practice early · ")+queue.length+(queue.length===1?" question":" questions")));
      })));
}
