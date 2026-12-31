// Stable IDs and one-time XP costs. Lifetime XP remains the progression score.
const outfits = [
  ["classic", 0, "Original Lina", "기본 리나"],
  ["academy", 15, "Academy Uniform", "아카데미 교복"],
  ["vmd", 20, "VMD Workwear", "VMD 작업복"],
  ["director", 35, "Backstage Director", "백스테이지 디렉터"],
  ["vintage", 25, "Vintage Hunter", "빈티지 쇼퍼"],
  ["street", 20, "Streetwear Stylist", "스트리트 스타일"],
  ["atelier", 25, "Atelier Designer", "아틀리에 디자이너"],
  ["buyer", 35, "Luxury Buyer", "럭셔리 부티크 바이어"],
  ["intern", 15, "Summer Intern", "서머 인턴"],
  ["upcycler", 30, "Sustainable Upcycler", "업사이클 아티스트"],
  ["winter", 30, "Winter Pop-up Crew", "윈터 팝업 크루"],
];
const accessories = [
  ["none", 0, "No accessory", "소품 해제"],
  ["satchel", 10, "Leather Satchel", "가죽 가방"],
  ["camera", 15, "Vintage Camera", "빈티지 카메라"],
  ["tape", 5, "Measuring Tape", "줄자"],
  ["tote", 10, "Canvas Tote", "에코백"],
  ["coffee", 5, "Coffee Cup", "커피 컵"],
  ["swatches", 10, "Fabric Swatches", "원단 견본"],
];
export const catalog = Object.entries({ outfit: outfits, accessory: accessories })
  .flatMap(([slot, list]) => list.map(([id, cost, en, ko], i) => ({ slot, id, cost, en, ko, frame: i - 1 })));
// Keep this milestone fixed when future lessons are added.
const firstShift = ["1-1", "2-1", "3-1", "4-1", "5-1", "5-2"];
export function graduated(save) {
  const done = save.packs?.["store-floor"]?.completed_lessons;
  return Array.isArray(done) && firstShift.every(id => done.includes(id));
}

catalog.push({ slot: "outfit", id: "honors", cost: 0, frame: 0, reward: true,
  en: "Academy Gold", ko: "골드 교복" });

export function collection(w, slot) {
  const items = catalog.filter(i => i.slot === slot && (i.cost || i.reward));
  const missing = items.filter(i => !w.owned.has(i.id));
  const next = missing.sort((a, b) => (a.cost || Infinity) - (b.cost || Infinity))[0];
  return { total: items.length, count: items.length - missing.length, next };
}

export const findItem = (id) => catalog.find((it) => it.id === id);

export function wardrobe(save) {
  const raw = save.wardrobe || {};
  const owned = new Set(["classic", "none"]);
  if (graduated(save)) owned.add("honors");
  let balance = Number.isSafeInteger(save.xp) && save.xp > 0 ? save.xp : 0;
  for (const id of Array.isArray(raw.owned) ? raw.owned : []) {
    const item = findItem(id);
    if (item && item.cost && !owned.has(id) && item.cost <= balance) {
      owned.add(id);
      balance -= item.cost;
    }
  }
  const equipped = (slot, fallback) => owned.has(raw[slot]) && findItem(raw[slot]).slot === slot ? raw[slot] : fallback;
  return { balance, owned, outfit: equipped("outfit", "classic"), accessory: equipped("accessory", "none") };
}

export function dress(save, id, purchase = false) {
  const item = findItem(id);
  const { owned, balance, outfit, accessory } = wardrobe(save);
  if (!item || (!owned.has(id) && (item.reward || !purchase || balance < item.cost))) return save;
  owned.add(id);
  return { ...save, wardrobe: { outfit, accessory, owned: [...owned].filter((key) => findItem(key).cost), [item.slot]: id } };
}
