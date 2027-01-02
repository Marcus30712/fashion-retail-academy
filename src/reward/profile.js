import {catalog} from "../pack/catalog.js";
import {checkBadges,BADGES} from "./badges.js";

export function profile(index,save){
  return catalog(index,save).groups.flatMap(group=>group.courses.map(({pack,done,total})=>{
    const progress=save.packs?.[pack.id];
    const finished=new Set(progress?.completed_lessons);
    let correct=0,attempted=0,scored=0;
    for(const lesson of pack.chapters.flatMap(c=>c.lessons)){
      const score=progress?.scores?.[lesson.id];
      if(!finished.has(lesson.id) || !Number.isSafeInteger(score?.total) || score.total<=0 ||
        !Number.isSafeInteger(score.correct) || score.correct<0 || score.correct>score.total) continue;
      correct+=score.correct;
      attempted+=score.total;
      scored++;
    }
    return {id:pack.id,name:pack.name,done,total,correct,attempted,scored};
  }));
}

// Display historical eligibility without changing the save or triggering a reward.
export function visibleBadges(index,save){
  const ids=new Set([...(save.badges||[]),...checkBadges(save)]);
  const started=profile(index,save).filter(c=>c.done>0);
  if(started.length) ids.add("first_lesson");
  if(started.some(c=>c.total===c.done)) ids.add("pack_complete");
  for(const pack of index){
    const first=pack.chapters[0]?.lessons || [];
    const done=new Set(save.packs?.[pack.id]?.completed_lessons);
    if(first.length && first.every(l=>done.has(l.id))) ids.add("chapter1_done");
  }
  return new Set(BADGES.filter(b=>ids.has(b.id)).map(b=>b.id));
}

export function milestones(courses){
  const lessons=courses.reduce((n,c)=>n+c.done,0);
  const complete=courses.filter(c=>c.total && c.done===c.total).length;
  return [["First ten",lessons,10,"different lessons"],["Half century",lessons,50,"different lessons"],
    ["Course collector",complete,3,"complete courses"]];
}
