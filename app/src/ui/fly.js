/* Coins that fly from where a reward is to the balance in the Home's top bar (the element marked data-fly="balance"), the way the
   prototype flies them (tools/src/kit.js, K.flyCoins): a burst, an arc, a turn, and a bump of the balance's coin as each one lands. They
   are drawn in #overlay, above every screen, and take themselves away; the returned promise is kept when the last has landed. With
   reduced motion nothing flies. rectOf(selector) says where an element is, as a rect in the page. */
import { tick } from "../core/platform.js";

const COIN = "assets/home/coin.webp";

export function rectOf(sel) {
  const e = document.querySelector(sel);
  if (!e) return null;
  const b = e.getBoundingClientRect();
  return { x: b.left, y: b.top, w: b.width, h: b.height };
}

export function fly(from, n = 12) {
  const target = document.querySelector('[data-fly="balance"]'), root = document.querySelector(".screen.home");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!from || !target || !root || reduce) return new Promise((r) => setTimeout(r, reduce ? 300 : 0));
  const to = target.getBoundingClientRect(), host = document.getElementById("overlay");
  const w = 30 * (root.getBoundingClientRect().width / 393);   // the prototype's coin is 30 px on its 393 px screen
  const sx = from.x + from.w / 2 - w / 2, sy = from.y + from.h / 2 - w / 2, tx = to.left + to.width / 2 - w / 2, ty = to.top + to.height / 2 - w / 2;
  for (let i = 0; i < n; i++) {
    const c = document.createElement("img");
    c.src = COIN; c.alt = "";
    c.style.cssText = `position:absolute;left:${sx}px;top:${sy}px;width:${w}px;height:${w * 1.17}px;pointer-events:none;z-index:640;will-change:transform`;
    host.appendChild(c);
    const ox = (Math.random() - .5) * 120, oy = (Math.random() - .5) * 70;
    const mx = (tx - sx) * .35 + ox * 1.6 - 60, my = (ty - sy) * .45 + oy;
    const a = c.animate([
      { transform: "translate(0,0) scale(.3) rotate(0deg)", opacity: 0 },
      { transform: `translate(${ox}px,${oy}px) scale(1.15) rotate(120deg)`, opacity: 1, offset: .22, easing: "cubic-bezier(.3,0,.4,1)" },
      { transform: `translate(${mx}px,${my}px) scale(1) rotate(300deg)`, opacity: 1, offset: .62, easing: "cubic-bezier(.5,0,.8,.6)" },
      { transform: `translate(${tx - sx}px,${ty - sy}px) scale(.55) rotate(540deg)`, opacity: 1 },
    ], { duration: 900 + Math.random() * 250, delay: i * 45, fill: "both" });
    a.onfinish = () => { if (!c.isConnected) return; c.remove(); target.classList.remove("bump"); void target.offsetWidth; target.classList.add("bump"); };
  }
  tick(14);
  return new Promise((r) => setTimeout(r, 1000 + n * 45 + 450));
}
