/* Coins that fly from where a reward is to a balance, the way the referral prototype flew them: a burst, an arc, a
   turn, and a bump of the balance as each one lands. They are drawn in #overlay, above every screen, and take themselves away; the returned
   promise is kept when the last has landed. With reduced motion nothing flies. rectOf(selector or element) says where an element is, as a
   rect in the page.

     fly(from, n)                          to the Home's balance in the top bar (the element marked data-fly="balance")
     flyTo(from, to, n, src)               to any element (or selector), with any small picture: the Referral's coins and its cash
     flyLabel(from, to, text, cls)         a word in a chip, from one element to another: Convert sooner's "-1h" to the time it takes off */
import { tick, reducedMotion } from "../core/platform.js";

const COIN = "assets/home/coin.webp";

export function rectOf(sel) {
  const e = typeof sel === "string" ? document.querySelector(sel) : sel;
  if (!e) return null;
  const b = e.getBoundingClientRect();
  return { x: b.left, y: b.top, w: b.width, h: b.height };
}

export function flyTo(from, to, n = 12, src = COIN) {
  const target = typeof to === "string" ? document.querySelector(to) : to, layers = document.getElementById("layers");
  const reduce = reducedMotion();
  if (!from || !target || !layers || reduce) return new Promise((r) => setTimeout(r, reduce ? 300 : 0));
  const dest = target.getBoundingClientRect(), host = document.getElementById("overlay");
  const w = 30 * (Math.min(layers.getBoundingClientRect().width, 560) / 393);   // the prototype's coin is 30 px on its 393 px screen (the Home is at most 560 wide)
  const sx = from.x + from.w / 2 - w / 2, sy = from.y + from.h / 2 - w / 2, tx = dest.left + dest.width / 2 - w / 2, ty = dest.top + dest.height / 2 - w / 2;
  for (let i = 0; i < n; i++) {
    const c = document.createElement("img");
    c.src = src; c.alt = "";
    c.style.cssText = `position:absolute;left:${sx}px;top:${sy}px;width:${w}px;height:${w * 1.17}px;object-fit:contain;pointer-events:none;z-index:640;will-change:transform`;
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

/** a word that lifts off one element (its text: the chip is that text's size, padded) and lands on another, shrinking into it; cls gives
    the chip its colours. Drawn in #overlay; the promise is kept when it lands. With reduced motion nothing flies. */
export function flyLabel(from, to, text, cls) {
  const a = typeof from === "string" ? document.querySelector(from) : from, b = typeof to === "string" ? document.querySelector(to) : to;
  const host = document.getElementById("overlay");
  if (!a || !b || !host || reducedMotion()) return Promise.resolve();
  const o = host.getBoundingClientRect(), s = a.getBoundingClientRect(), d = b.getBoundingClientRect(), cs = getComputedStyle(a);
  const pad = s.height * .32, w = s.width + pad * 3, h = s.height + pad * 2;
  const c = document.createElement("span");
  c.className = cls; c.textContent = text;
  c.style.cssText = `position:absolute;left:${s.left - o.left - pad * 1.5}px;top:${s.top - o.top - pad}px;width:${w}px;height:${h}px;` +
    `font:${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily};z-index:640;pointer-events:none;will-change:transform`;
  host.appendChild(c);
  const dx = d.left + d.width / 2 - (s.left + s.width / 2), dy = d.top + d.height / 2 - (s.top + s.height / 2), k = d.height / h;
  const anim = c.animate([
    { transform: "translate(0,0) scale(1)", opacity: 1 },
    { transform: `translate(${dx * .45}px,${dy * .08}px) scale(1.18)`, opacity: 1, offset: .3, easing: "cubic-bezier(.4,0,.7,.5)" },   // along first, under what is above it
    { transform: `translate(${dx}px,${dy}px) scale(${k * 1.1})`, opacity: 1, offset: .88 },
    { transform: `translate(${dx}px,${dy}px) scale(${k * 1.5})`, opacity: 0 },
  ], { duration: 820, fill: "both" });
  tick(10);
  return new Promise((r) => { anim.onfinish = () => { c.remove(); r(); }; });
}

export function fly(from, n = 12) {
  const root = document.querySelector(".screen.home");   // only when the Home is there to fly to
  return root ? flyTo(from, '[data-fly="balance"]', n) : new Promise((r) => setTimeout(r, 0));
}
