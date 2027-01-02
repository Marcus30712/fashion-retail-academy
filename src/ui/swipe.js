// Reuse the screen's own back action, including any exit confirmation.
const actions = [
  ".chooser-screen > .top > button:first-child",
  ".academy-screen > .top > button:first-child",
  ".math-screen > button:first-child",
  ".practice-back", "#quit",
].join(",");

export function installPageTurns(root, app) {
  let drag, turning;
  function interrupt() {
    drag = null;
    turning?.cancel();
    turning = null;
    sheet.remove();
  }
  const sheet = document.createElement("div");
  sheet.className = "page-turn";
  sheet.setAttribute("aria-hidden", "true");

  const blocked = () => document.querySelector(".modal-back, dialog[open]");
  function finish(commit = false) {
    if (!drag) return;
    const { button, width, active, direction, page } = drag;
    drag = null;
    if (!active) return;
    const valid = () => !blocked() && (page ? page === app.forward && page.save === app.save : root.contains(button) && !button.disabled);
    const done = () => {
      sheet.remove();
      if (!commit || !valid()) return;
      if (page) app.restoreForward();
      else button.click();
    };
    if (!sheet.isConnected || matchMedia("(prefers-reduced-motion: reduce)").matches) return done();
    const animation = sheet.animate([
      { transform: sheet.style.transform },
      { transform: `translateX(${commit ? 0 : -width * direction}px)` }
    ], {duration: commit ? 420 : 260, easing: "ease-out"});
    turning = animation;
    animation.onfinish = () => { if (turning === animation) { turning = null; done(); } };

  }

  document.addEventListener("touchstart", e => {
    if (e.touches.length > 1) return interrupt();
    if (drag) finish();
    if (e.touches.length !== 1 || sheet.isConnected || blocked()) return;
    const { clientX: x, clientY: y } = e.touches[0];
    if (x < 12 || x > innerWidth - 12 || (x > 36 && x < innerWidth - 36) || e.target.closest("input, textarea, select, [contenteditable], [role=slider], .tabbar, .page-forward")) return;
    const direction = x <= 36 ? 1 : -1;
    const page = direction < 0 ? app.forward : null;
    const button = root.querySelector(actions);
    if (direction < 0 ? !page || page.save !== app.save : !button || button.disabled) return;
    drag = { direction, page, button, x, y, width: innerWidth, distance: 0 };
  }, {passive:true});

  document.addEventListener("touchmove", e => {
    if (!drag) return;
    if (!e.cancelable || e.touches.length !== 1 || blocked()) return finish();
    const dx = (e.touches[0].clientX - drag.x) * drag.direction;
    const dy = Math.abs(e.touches[0].clientY - drag.y);
    if (!drag.active) {
      if (Math.max(Math.abs(dx), dy) < 8) return;
      if (dx <= dy * 1.5) return finish();
      drag.active = true;
      sheet.classList.toggle("forward", drag.direction < 0);
      sheet.textContent = drag.direction < 0 ? "→" : "←";
      sheet.style.setProperty("--finger", drag.y + "px");
      if (!matchMedia("(prefers-reduced-motion: reduce)").matches) document.body.append(sheet);
    }
    e.preventDefault();
    drag.distance = Math.max(0, dx);
    sheet.style.transform = `translateX(${(drag.distance - drag.width) * drag.direction}px)`;
    if (drag.distance >= drag.width / 2) finish(true);
  }, {passive:false});
  document.addEventListener("touchend", () => {
    if (drag) finish(drag.distance >= Math.min(96, drag.width / 4));
  });
  document.addEventListener("touchcancel", interrupt);
  window.addEventListener("resize", interrupt);
  document.addEventListener("visibilitychange", interrupt);
  window.addEventListener("pagehide", interrupt);
}
