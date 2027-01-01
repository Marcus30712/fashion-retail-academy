import { tutorialButton } from "./tutorial.js";
import { el, mount } from "./dom.js";
import { lina } from "./lina.js";
import { lang } from "../core/i18n.js";

const tips = [
  ["Before recommending a jacket, ask where the customer will wear it. A rainy commute and an indoor dinner call for different fabrics.", "재킷을 추천하기 전에 어디서 입을지 물어보세요. 비 오는 출근길과 실내 저녁 모임에 어울리는 소재는 달라요."],
  ["A size label is only a starting point. Compare the shoulder width and sleeve length with a jacket that fits well.", "사이즈 표기는 출발점이에요. 잘 맞는 재킷과 어깨너비, 소매 길이를 비교해 보세요."],
  ["If a popular size sells out by noon, the sales report misses afternoon demand. Record requests for missing sizes.", "인기 사이즈가 정오에 품절되면 오후 수요는 매출에 잡히지 않아요. 품절 후 문의도 기록해 보세요."],
  ["When a display attracts attention but few sales, check whether shoppers can easily find the price and available sizes.", "진열대에 사람이 몰려도 구매가 적다면 가격과 사이즈를 쉽게 찾을 수 있는지 확인해 보세요."],
  ["If 8 of 40 visitors buy something, your conversion rate is 20%. Compare similar days before judging a new display.", "방문객 40명 중 8명이 구매하면 구매 전환율은 20%예요. 진열 효과는 비슷한 요일끼리 비교해 보세요."],
  ["A bag that costs $60 and sells for $100 earns $40 in gross profit. A $10 discount cuts that profit by a quarter.", "원가 6만 원인 가방을 10만 원에 팔면 매출총이익은 4만 원이에요. 1만 원을 할인하면 이익은 25% 줄어요."],
  ["Check returns by style and size. Several notes about tight sleeves can reveal a fit issue that sales totals hide.", "스타일과 사이즈별로 반품 이유를 살펴보세요. 소매가 좁다는 의견이 반복되면 핏을 점검할 단서예요."],
  ["Before promising a pickup, verify the exact color and size on the shelf. An inventory count can include a damaged item.", "매장 픽업을 약속하기 전에 색상과 사이즈를 직접 확인하세요. 전산 재고에는 손상된 상품이 포함될 수 있어요."],
  ["Pair a new piece with something the customer already owns. Ask which shoes they wear most often.", "고객이 자주 신는 신발을 물어보세요. 이미 가진 옷과 소품을 활용하면 새 옷을 입을 장면이 더 쉽게 떠올라요."],
  ["If you have 30 scarves and sell 10 each week, you have three weeks of stock at that pace. Compare that with delivery time.", "스카프가 30장 남고 매주 10장씩 팔리면 3주치 재고예요. 다음 입고까지 걸리는 시간과 비교해 보세요."],
];

function pickTip(key) {
  let last = -1;
  try { last = Number.parseInt(localStorage.getItem(key), 10); } catch { /* Storage is optional. */ }
  const skip = last >= 0 && last < tips.length;
  let index = Math.floor(Math.random() * (tips.length - Number(skip)));
  if (skip && index >= last) index++;
  try { localStorage.setItem(key, String(index)); } catch { /* Still show the tip. */ }
  return tips[index];
}

export function dailyTip(day) {
  const index = Math.floor(Date.parse(day + "T00:00:00Z") / 86400000) % tips.length;
  return tips[index][lang() === "ko" ? 1 : 0];
}

export function render(root, app) {
  const ko = lang() === "ko";
  const tip = pickTip(app.cfg.id + ".lastTip");
  const start = () => {
    if (!app.pack() && app.index.some(p => p.id === "foundations"))
      app.commit({ ...app.save, currentPack: "foundations" });
    app.show("home");
  };
  mount(root, el("main", { class: "welcome" },
    lina("wave"),
    el("h1", null, app.cfg.shortName),
    el("section", { class: "welcome-tip" },
      el("strong", null, ko ? "리나의 패션 리테일 팁" : "Lina’s retail tip"),
      el("p", null, tip[ko ? 1 : 0])),
    el("button", { id: "welcome-start", class: "btn primary wide",
      onclick: start }, ko ? "시작하기" : "Get started"),
    tutorialButton(start)));
}
