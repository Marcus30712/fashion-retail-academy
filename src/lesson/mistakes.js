import { nextDay, isDate } from "../core/rules.js";

export function entries(save) {
  return Array.isArray(save.mistakes) ? save.mistakes.filter(m =>
    m && typeof m.pack === "string" && typeof m.lesson === "string" &&
    Number.isInteger(m.index) && m.index >= 0 && typeof m.topic === "string" &&
    typeof m.prompt === "string" && [0,1,2,3].includes(m.stage) &&
    (m.stage === 3 ? m.due === null : typeof m.due === "string" && isDate(m.due))) : [];
}

export function prompt(item) {
  return JSON.stringify([item.type, item.q, item.text, item.customer, item.concept]);
}

export function recordMiss(save, pack, lesson, index, item, today) {
  const rest = entries(save).filter(m => m.pack !== pack || m.lesson !== lesson || m.index !== index);
  return { ...save, mistakes: [...rest, { pack, lesson, index, topic: item.concept || lesson, question: item.q || item.text || item.customer,
    prompt: prompt(item), stage: 0, due: nextDay(today) }] };
}

export function reviewAnswer(save, entry, correct, today) {
  const mistakes = entries(save).map(m => {
    if (m !== entry || m.stage === 3 || (correct && m.due > today)) return m;
    const stage = correct ? m.stage + 1 : 0;
    let due = today;
    for (let i = 0; i < [1,3,7,0][stage]; i++) due = nextDay(due);
    return { ...m, stage, due: stage === 3 ? null : due };
  });
  return { ...save, mistakes };
}
