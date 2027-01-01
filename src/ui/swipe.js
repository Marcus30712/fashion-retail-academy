// Reuse the screen's own back action, including any exit confirmation.
const actions = [
  ".chooser-screen > .top > button:first-child",
  ".academy-screen > .top > button:first-child",
  ".math-screen > button:first-child",
  ".practice-back", "#quit",
].join(",");

export function installSwipeBack(root) {
  let drag;
  const sheet = document.createElement("div");
  sheet.className = "page-turn";
  sheet.setAttribute("aria-hidden", "true");
  sheet.textContent = "←";
  const blocked = () => document.querySelector(".modal-back, dialog[open]");
  function finish(commit = false) {
    if (!drag) return;
    const { button, width, active } = drag;
    drag = null;
    if (!active) return;
    const valid = () => root.contains(button) && !blocked() && !button.disabled;
    const done = () => {
      sheet.remove();
      if (commit && valid()) button.click();
    };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return done();
    const animation = sheet.animate([
      { transform: sheet.style.transform },
      { transform: `translateX(${commit ? 0 : -width}px)` }
    ], {duration: commit ? 165 : 125, easing: "ease-out"});
    animation.onfinish = done;
    animation.oncancel = () => sheet.remove();
  }

  document.addEventListener("touchstart", e => {
    if (drag) finish();
    if (e.touches.length !== 1 || sheet.isConnected || blocked()) return;
    const { clientX: x, clientY: y } = e.touches[0];
    if (x > 36 || e.target.closest("input, textarea, select, [contenteditable], [role=slider]")) return;
    const button = root.querySelector(actions);
    if (!button || button.disabled) return;
    drag = { button, x, y, width: innerWidth, distance: 0 };
  }, {passive:true});

  document.addEventListener("touchmove", e => {
    if (!drag) return;
    if (!e.cancelable || e.touches.length !== 1 || blocked()) return finish();
    const dx = e.touches[0].clientX - drag.x;
    const dy = Math.abs(e.touches[0].clientY - drag.y);
    if (!drag.active) {
      if (Math.max(Math.abs(dx), dy) < 8) return;
      if (dx <= dy * 1.5) return finish();
      drag.active = true;
      sheet.style.setProperty("--finger", drag.y + "px");
      document.body.append(sheet);
    }
    e.preventDefault();
    drag.distance = Math.max(0, dx);
    sheet.style.transform = `translateX(${drag.distance - drag.width}px)`;
    if (drag.distance >= drag.width / 2) finish(true);
  }, {passive:false});
  document.addEventListener("touchend", () => {
    if (drag) finish(drag.distance >= Math.min(96, drag.width / 4));
  });
  document.addEventListener("touchcancel", () => finish());
  window.addEventListener("resize", () => finish());
}
