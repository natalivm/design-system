/* What the onboarding looks like on the real Home (the logic is core/onboarding.js), from the Figma flow on the page "Home · Components and
   screen" (the parts: section "Onboarding components" 31830:5441; the states: section "Onboarding screens" 31835:8227). Two places: the card that sits above the Tasks, Money Safe and Roulette tiles
   (MissionCard: the tasks one at a time, Mission complete, the 2x coins offer and the boost on), and a layer over the Home (OnboardingLayer:
   the dim with its line and the hand, the 1, 2, 3, the welcome reward, and the waits for the App Store and a video).

   Everything is in the Home's own system (home.css): Figma pixels times --u, placed with the numbers Figma gives (--x, --y, --w, --h and --fs
   on .f and .t, relative to the card), the type scale, and the Home's colours (--h-ob-..., the Figma variables home/onboarding/...). The parts
   repeat, so each is drawn once here and used everywhere it appears: the purple Card, the Dots, the action Button with its VideoIcon, the
   Coins amount, the light Pill (plain, or with the clock and a time), the Starburst and the 2X COINS title. What they say is FLOW (design-system/onboarding-flow.json,
   shared with the native app); this file is how it looks. */
import { html, useState, useEffect, useLayoutEffect, useRef } from "../../vendor/htm-preact.js";
import { onboarding, hooks, MISSIONS, rich } from "../core/onboarding.js";
import { FLOW } from "../core/onboarding-flow.js";
import { hms } from "../core/clock.js";
import { press } from "../ui/kit.js";
import { rectOf, fly } from "../ui/fly.js";
import { ClockIcon } from "../ui/screen-head.js";
import { useStore } from "../core/store.js";
import { debug } from "../core/debug.js";
import { player } from "../core/player.js";

hooks.rect = rectOf;
hooks.fly = fly;   // the coins that fly to the balance are the app's own (ui/fly.js), as every claim on the Home flies them

const A = (f) => "assets/onboarding/" + f;
const H = (f) => "assets/home/" + f;
const fill = (str, vars) => str.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m));
const reduce = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
/** a flow string as markup: **words** are the accent (the coach lines' green) */
const say = (str) => rich(str).map(([t, k]) => (k ? html`<em>${t}</em>` : t));
// a place in Figma pixels for .f and .t (home.css). A size not given is the content's own: --w and --h are cleared, not left to come down
// from a part placed with them around this one
const at = (x, y, w, h, fs) => `--x:${x};--y:${y};--w:${w ?? "initial"};--h:${h ?? "initial"}` + (fs ? `;--fs:${fs}` : "");

export function useOnboarding() {
  useStore(onboarding);
  return onboarding.state;
}

/* ---------- the parts ---------- */

// the video icon after a label: this button plays a rewarded video first. It goes when no video is ready.
const VideoIcon = ({ x, y, w = 56, h = 37 }) => html`<svg class="f ob-vid" style=${at(x, y, w, h)} viewBox="0 0 58 39" aria-hidden="true">
  <path class="bg" d="M48.34 1C53.18 1 57.11 4.93 57.11 9.77V28.8C57.11 33.65 53.18 37.57 48.34 37.57H9.77C4.93 37.57 1 33.65 1 28.8V9.77C1 4.93 4.93 1 9.77 1Z" />
  <path class="play" d="M39.13 15.57C40.81 16.77 40.81 19.27 39.13 20.46L27.81 28.51C25.82 29.92 23.07 28.5 23.07 26.06V9.97C23.07 7.54 25.82 6.12 27.81 7.53Z" />
</svg>`;

/** the one action button: blue GO!, green Claim! (with the video icon when it plays one); the tasks' size (307 x 91) or the big one (324 x 107) */
function Button({ x, y, big, tone, label, ad, onClick, disabled, coach, flyId }) {
  const w = big ? 324 : 307, h = big ? 107 : 91;
  return html`<button class=${"f ob-btn " + tone + (ad ? " ad" : "")} style=${at(x, y, w, h)} data-coach=${coach} data-fly=${flyId}
      disabled=${disabled} aria-label=${ad ? label + ", watch a video" : label} onClick=${press(onClick)}>
    <span class="lbl">${label}</span>${ad ? html`<${VideoIcon} x=${0} y=${0} />` : null}
  </button>`;
}

/** the three dots: one fills with a check, with a pop, as each task is claimed. The card's (57 px) or the 1, 2, 3's (133 px) */
const Dots = ({ x, y, done, big }) => html`<span class=${"f ob-dots" + (big ? " big" : "")} style=${at(x, y)} aria-label=${done + " of " + MISSIONS.length + " tasks done"}>
  ${MISSIONS.map((_, i) => html`<i class=${i < done ? "on" : ""} key=${i}>${i < done ? html`<img src=${A("check.webp")} alt="" />` : null}</i>`)}
</span>`;

/** coins, one format everywhere (Figma Onboarding/Coins): the number, then the Home's coin, 24 apart */
const Coins = ({ x, y, n, flyId }) => html`<span class="f ob-coins" style=${at(x, y)}>
  <span class="ob-num">${n}</span><img src=${H("top-coin.png")} alt="" data-fly=${flyId} />
</span>`;

/** the light pill (Figma Onboarding/Pill): plain under the coins and the no-video line, or with the Home's clock and a time (Show time,
    Time): 15 min on the offer, the boost's live clock once it is on. One layout: the clock, then the time, both on the pill's middle */
const Pill = ({ x, y, w, time, children }) => html`<span class=${"f ob-pill" + (time != null ? " timed" : "")} style=${at(x, y, w, 102)}>
  ${time != null && html`<${ClockIcon} cls="ob-clock" /><span class="ob-time">${time}</span>`}${children}
</span>`;

// the starburst with its word (Boost!, It's ON), tilted as in Figma
const STAR = "M126.81 31.17L107.05 16.28C103.48 13.58 98.31 15.61 97.53 20.02L93.39 43.46C92.77 46.98 89.23 49.18 85.8 48.18L61.98 41.24C57.63 39.97 53.5 43.8 54.43 48.23L59.25 71.16C59.99 74.72 57.44 78.11 53.82 78.38L29.37 80.2C24.79 80.54 22.28 85.68 24.81 89.5L37.75 109.01C39.78 112.08 38.6 116.23 35.27 117.78L13.48 127.86C9.29 129.8 8.77 135.54 12.54 138.2L31.94 151.91C34.95 154.04 35.34 158.35 32.77 160.99L16.35 177.87C13.14 181.17 14.69 186.71 19.15 187.86L42.65 193.95C46.19 194.86 48.09 198.7 46.68 202.08L37.64 223.63C35.88 227.84 39.26 232.39 43.8 231.92L68.37 229.34C71.95 228.97 75.06 231.81 75 235.41L74.62 258.99C74.55 263.49 79.27 266.47 83.3 264.45L105.51 253.34C108.68 251.76 112.53 253.25 113.8 256.57L122.39 279.04C123.98 283.21 129.41 284.24 132.42 280.95L149 262.81C151.37 260.21 155.47 260.21 157.85 262.81L174.43 280.95C177.44 284.24 182.87 283.21 184.46 279.04L193.05 256.57C194.32 253.25 198.17 251.76 201.34 253.34L223.55 264.45C227.57 266.47 232.3 263.49 232.23 258.99L231.85 235.41C231.79 231.81 234.89 228.97 238.47 229.34L263.05 231.92C267.59 232.39 270.97 227.84 269.21 223.63L260.17 202.08C258.75 198.7 260.66 194.86 264.2 193.95L287.7 187.86C292.16 186.71 293.71 181.17 290.49 177.87L274.07 160.99C271.5 158.35 271.9 154.04 274.91 151.91L294.31 138.2C298.08 135.54 297.56 129.8 293.37 127.86L271.58 117.78C268.24 116.23 267.07 112.08 269.1 109.01L282.04 89.5C284.57 85.68 282.06 80.54 277.48 80.2L253.03 78.38C249.41 78.11 246.86 74.72 247.6 71.16L252.42 48.23C253.35 43.8 249.22 39.97 244.87 41.24L221.04 48.18C217.62 49.18 214.08 46.98 213.46 43.46L209.31 20.02C208.53 15.61 203.37 13.58 199.79 16.28L180.04 31.17C177.22 33.3 173.18 32.54 171.32 29.54L158.53 8.84C156.18 5.05 150.67 5.05 148.32 8.84L135.52 29.54C133.67 32.54 129.63 33.3 126.81 31.17Z";
const Starburst = ({ x, y, word }) => html`<span class="f ob-star" style=${at(x, y, 300, 290)}>
  <svg viewBox="3.4 -0.4 300 290" aria-hidden="true"><path d=${STAR} /></svg>
  <span class="word">${word.split(" ").map((w, i) => html`${i ? html`<br />` : null}${w}`)}</span>
</span>`;

/** 2X COINS, in Baloo: the 2X gold with its hard shadow */
const TwoX = ({ x, y }) => html`<span class="t ob-2x" style=${at(x, y, null, null, 82)}><b>${FLOW.boost.x}</b> ${FLOW.boost.word}</span>`;

/** the purple card everything in the onboarding sits on */
const Card = ({ h, cls = "", children }) => html`<div class=${"ob-card " + cls} style=${`--ch:${h}`} data-ob="card">${children}</div>`;

/* ---------- the card on the Home ---------- */
export function MissionCard() {
  const s = useOnboarding();
  if (!s || !s.card) return null;
  const C = { tasks: TasksCard, complete: CompleteCard, offer: BoostCard, on: BoostCard }[s.card];
  return html`<section class="hm-sec ob-sec" aria-label="Your tasks"><${C} s=${s} key=${s.card === "on" ? "offer" : s.card} /></section>`;
}

function TasksCard({ s }) {
  const done = s.m.filter((x) => x === "claimed").length;
  return html`<${Card} h=${342}>
    <h3 class="t ob-title" style=${at(42, 32, null, null, 42)}>${FLOW.card.title}</h3>
    <${Dots} x=${762} y=${26} done=${done} />
    <${TaskRow} s=${s} i=${s.t} key=${s.t} />
  </${Card}>`;
}

const ICON = {
  pile: html`<span class="f ob-icon pile" style=${at(30, 125, 187, 187)}><img class="f" style=${at(-18, 43, 219, 170)} src=${A("task-pile.webp")} alt="" /></span>`,
  domino: html`<img class="f ob-icon" style=${at(30, 125, 187, 187)} src=${A("game-domino.webp")} alt="" />`,
  watersort: html`<img class="f ob-icon" style=${at(30, 125, 187, 187)} src=${A("game-watersort.webp")} alt="" />`,
};

/** one task: its icon, what to do, the coins and the button; Claimed! (green, with a pop) once it is claimed */
function TaskRow({ s, i }) {
  // the button names the task (Task 2, blue) while it comes in and while its coins fly; otherwise GO!, or Claim! once it is played
  const m = MISSIONS[i], st = s.m[i], naming = st === "next" || (st === "go" && s.busy) || (s.flying && st !== "claimed");
  const claim = st === "claim" && !naming, ad = claim && onboarding.videoReady;
  const label = naming ? fill(FLOW.card.label, { n: i + 1 }) : claim ? FLOW.card.claim : FLOW.card.go;
  return html`<div class=${"ob-row " + st}>
    <span class="f ob-panel" style=${at(14, 112, 1009, 215)}></span>
    <span class="ob-in">
      ${ICON[m.icon]}
      <span class="t ob-what" style=${at(258, 141, null, null, 48)}>${m.title}</span>
      ${m.game && html`<span class="t ob-game" style=${at(258, 215, null, null, 42)}>in ${m.game}</span>`}
      <${Coins} x=${717} y=${121} n=${m.coins} flyId=${"task" + i} />
      <${Button} x=${678} y=${221} tone=${claim ? "claim" : "go"} label=${label} ad=${ad} coach="go"
        disabled=${s.busy || st === "next" || st === "claimed"} onClick=${() => onboarding.pressTask()} />
    </span>
    ${st === "claimed" && html`<span class="t c ob-claimed" style=${at(14, 181, 1009, null, 60)} role="status">${FLOW.card.claimed}</span>`}
  </div>`;
}

function CompleteCard({ s }) {
  const ad = onboarding.videoReady;
  return html`<${Card} h=${273} cls="done">
    <img class="f ob-art" style=${at(-4, -14, 298, 269)} src=${A("fox-done.webp")} alt="" />
    <h3 class="t ob-title" style=${at(351, 27, null, null, 42)}>${FLOW.complete.title}</h3>
    <${Dots} x=${761} y=${24} done=${MISSIONS.length} />
    <${Pill} x=${387} y=${140} w=${617}><${Coins} x=${38} y=${1} n=${FLOW.complete.coins} flyId="complete" /></${Pill}>
    <${Button} x=${698} y=${137} big tone="claim" label=${FLOW.complete.claim} ad=${ad} disabled=${s.busy} onClick=${() => onboarding.claimComplete()} />
  </${Card}>`;
}

/** the 2x coins: the offer (for a video), then It's ON with the boost's clock; scrolled down it folds into one line, at the top it opens */
function BoostCard({ s }) {
  const on = s.card === "on", small = on && s.compact, ref = useRef(null), B = FLOW.boost;
  useEffect(() => {
    if (!on) return;
    const sc = ref.current && ref.current.closest(".hm-scroll");
    if (!sc) return;
    const k = () => sc.getBoundingClientRect().width / 1074;
    const f = () => { const st = onboarding.state; if (!st) return; if (!st.compact && sc.scrollTop > 40 * k()) onboarding.setCompact(true); else if (st.compact && sc.scrollTop <= 2) onboarding.setCompact(false); };
    sc.addEventListener("scroll", f, { passive: true });
    return () => sc.removeEventListener("scroll", f);
  }, [on]);
  const offline = navigator.onLine === false;
  return html`<div ref=${ref}><${Card} h=${small ? 164 : 342} cls=${"boost" + (on ? " on" : "") + (small ? " small" : "")}>
    <img class="f ob-art fox" style=${at(-10, -14, 381, 356)} src=${A("fox-boost.webp")} alt="" />
    <span class="t ob-title lim" style=${at(406, 27, null, null, 42)}>${B.title}</span>
    <span class="ob-mv twox" style=${small ? "--mx:45;--my:49" : "--mx:384;--my:94"}><${TwoX} x=${0} y=${0} /></span>
    <span class="ob-mv star" style=${small ? "--mx:380;--my:-63" : "--mx:738;--my:-34"}><${Starburst} x=${0} y=${0} word=${on ? B.on : B.offer} /></span>
    ${on ? html`<span class="ob-mv clock" style=${small ? "--mx:636;--my:29" : "--mx:356;--my:203"}><${Pill} x=${0} y=${0} w=${373} time=${hms(s.left)} /></span>`
      : onboarding.videoReady ? html`
        <${Pill} x=${356} y=${203} w=${648} time=${fill(B.length, {})} />
        <${Button} x=${694} y=${200} big tone="claim" label=${B.claim} ad disabled=${s.busy} onClick=${() => onboarding.takeBoost()} />`
      : html`<${Pill} x=${356} y=${203} w=${648}><span class="t ob-novideo" style=${at(40, 0, 568, 102, 36)} role="status">${offline ? FLOW.video.offline : FLOW.video.noBoost}</span></${Pill}>`}
  </${Card}></div>`;
}

/* ---------- the layer over the Home: the dim and its line, the 1, 2, 3, the welcome reward, the waits ---------- */
export function OnboardingLayer({ scroller }) {
  const s = useOnboarding();
  if (!s) return null;
  return html`<div class="ob-layer">
    ${(s.step === "intro" || s.step === "coach") && html`<${Coach} s=${s} scroller=${scroller} key=${"coach" + s.t} />`}
    <${PopupHost} s=${s} />
    ${s.wait && html`<${Wait} s=${s} />`}
  </div>`;
}

// the Home's Figma pixel, in CSS pixels
const unit = () => { const r = document.querySelector(".screen.home"); return r ? r.getBoundingClientRect().width / 1074 : 1; };

/** the dim with the card lit, a line above it and the hand on the button; during the 1, 2, 3 the card is big, with the fox, over the dim */
function Coach({ s, scroller }) {
  const [g, setG] = useState(null), intro = s.step === "intro";
  useLayoutEffect(() => {
    let dead = false, t = 0;
    const sc = scroller.current, card = () => document.querySelector('[data-ob="card"]');
    const place = () => {
      const root = document.querySelector(".screen.home"), c = card(), b = document.querySelector('[data-coach="go"]');
      if (dead || !root || !c) return;
      const R = root.getBoundingClientRect(), u = R.width / 1074, r = c.getBoundingClientRect(), br = b && b.getBoundingClientRect();
      setG({ x: (r.left - R.left) / u, y: (r.top - R.top) / u, w: r.width / u, h: r.height / u, H: R.height / u,
        bx: br ? (br.left - R.left) / u : 0, by: br ? (br.top - R.top) / u : 0 });
    };
    // the card in view with room for the line above it (the top bar stays where it is), then everything placed
    let wait = 40;
    const c = card();
    if (sc && c) {
      const r = c.getBoundingClientRect(), b = sc.getBoundingClientRect(), room = 300 * unit();
      if (r.top < b.top + room || r.bottom > b.bottom - 6) { sc.scrollTo({ top: sc.scrollTop + r.top - b.top - room, behavior: reduce() ? "auto" : "smooth" }); wait = reduce() ? 40 : 480; }
      sc.style.overflowY = "hidden";   // what is lit must not move
    }
    t = setTimeout(place, wait);
    addEventListener("resize", place);
    return () => { dead = true; clearTimeout(t); removeEventListener("resize", place); if (sc) sc.style.overflowY = ""; };
  }, [s.t, s.step]);
  if (!g) return null;
  const line = intro ? FLOW.coach.intro : s.t === 0 ? FLOW.coach.first : fill(FLOW.coach.next, { n: s.t + 1 });
  const hole = `left:calc(${g.x} * var(--u));top:calc(${g.y} * var(--u));width:calc(${g.w} * var(--u));height:calc(${g.h} * var(--u))`;
  const block = (x, y, w, h) => html`<div class="ob-block" style=${`left:calc(${x} * var(--u));top:calc(${y} * var(--u));width:calc(${w} * var(--u));height:calc(${h} * var(--u))`}></div>`;
  return html`<${Frag}>
    <div class=${"ob-hole" + (intro ? " shut" : "")} style=${hole}></div>
    ${intro ? html`<div class="ob-block all"></div>` : html`<${Frag}>
      ${block(0, 0, 1074, g.y)}${block(0, g.y + g.h, 1074, g.H - g.y - g.h)}${block(0, g.y, g.x, g.h)}${block(g.x + g.w, g.y, 1074 - g.x - g.w, g.h)}
    </${Frag}>`}
    <p class=${"ob-line" + (intro ? " intro" : "")} style=${`top:calc(${g.y - (intro ? 70 : 53)} * var(--u))`} role="status" key=${line}>${say(line)}</p>
    ${intro ? html`<${IntroCard} x=${g.x + 3} y=${g.y - 17} dots=${s.dots} />`
      : html`<img class="ob-hand" style=${`left:calc(${g.bx + 68} * var(--u));top:calc(${g.by + 63} * var(--u))`} src=${A("hand.webp")} alt="" />`}
  </${Frag}>`;
}

// the card, big, for the 1, 2, 3: the fox and the three dots filling
const IntroCard = ({ x, y, dots }) => html`<div class="ob-intro" style=${`left:calc(${x} * var(--u));top:calc(${y} * var(--u))`}>
  <span class="f ob-intro-bg" style=${at(0, 0, 1038, 354)}></span>
  <img class="f ob-intro-fox" style=${at(0, -14, 360, 368)} src=${A("fox-intro.webp")} alt="" />
  <${Dots} x=${437} y=${107} done=${dots} big />
</div>`;

/* ---------- the welcome reward ---------- */
function useCountUp(to, ms = 800) {
  const [v, setV] = useState(reduce() ? to : 0);
  useEffect(() => {
    if (reduce()) { setV(to); return; }
    let raf = 0, t0 = 0;
    const f = (ts) => { t0 = t0 || ts; const p = Math.min(1, (ts - t0) / ms); setV(Math.round(to * (1 - Math.pow(1 - p, 3)))); if (p < 1) raf = requestAnimationFrame(f); };
    raf = requestAnimationFrame(f);
    return () => cancelAnimationFrame(raf);
  }, [to]);
  return v;
}

// the popup stays a moment after it is done with, so it fades out
function PopupHost({ s }) {
  const [last, setLast] = useState(null);
  useEffect(() => {
    if (s.popup) { setLast(s.popup); return; }
    const t = setTimeout(() => setLast(null), 300);
    return () => clearTimeout(t);
  }, [s.popup]);
  return s.popup || last ? html`<${Reward} s=${s} live=${!!s.popup} />` : null;
}

function Reward({ s, live }) {
  const R = FLOW.reward, n = useCountUp(MISSIONS[0].coins), ad = onboarding.videoReady;
  const amount = fill(R.amount, {}).replace(String(MISSIONS[0].coins), String(n));   // +1000 Coins, counting up
  const [on, setOn] = useState(false), [k, setK] = useState(1);
  useEffect(() => { const r = requestAnimationFrame(() => requestAnimationFrame(() => setOn(true))); return () => cancelAnimationFrame(r); }, []);
  // the popup is 1647 Figma pixels tall: on a screen shorter than that (and a margin) it is drawn smaller, whole
  useLayoutEffect(() => {
    const f = () => { const r = document.querySelector(".screen.home"); if (!r) return; const R = r.getBoundingClientRect(); setK(Math.min(1, (R.height / (R.width / 1074) - 120) / 1647)); };
    f(); addEventListener("resize", f);
    return () => removeEventListener("resize", f);
  }, []);
  return html`<div class=${"ob-pop" + (on && live ? " on" : "")} role="dialog" aria-modal="true" aria-label=${R.title}>
    <div class="ob-pop-body" style=${`--k:${k}`}>
      <h2 class="t c ob-pop-title" style=${at(0, 0, 1074, null, 100)}>${R.title}</h2>
      <span class="f ob-pop-art" style=${at(-3, 235, 1080, 748)} data-fly="reward">
        <img class="f" style=${at(0, 39, 1080, 709)} src=${A("reward-coins.webp")} alt="" />
        <img class="f sparks" style=${at(138, 0, 826, 732)} src=${A("reward-sparks.webp")} alt="" />
      </span>
      <p class="t c ob-pop-amount" style=${at(0, 985, 1074, null, 100)} data-t=${amount}>${amount}</p>
      <p class="t c ob-pop-text" style=${at(80, 1212, 913, null, 60)}>${R.text}</p>
      <button class=${"f ob-btn claim-now go" + (ad ? " ad" : "")} style=${at(129, 1463, 817, 184)} disabled=${s.busy || !live}
          aria-label=${ad ? R.action + ", watch a video" : R.action} onClick=${press(() => onboarding.rewardOk())}>
        <span class="lbl">${R.action}</span>${ad ? html`<${VideoIcon} x=${0} y=${0} w=${96} h=${63} />` : null}
      </button>
    </div>
  </div>`;
}

/* ---------- the waits: the game opening in the App Store, a rewarded video (a line over the dim) ---------- */
function Wait({ s }) {
  const store = s.wait === "store", m = MISSIONS[s.t] || {};
  return html`<div class="ob-wait" role="status"><p>${store ? fill(FLOW.store, { game: m.game || "" }) : FLOW.video.title}</p></div>`;
}

/* ---------- Play on the website: what a player taps next ----------
   The web-app page (tools/src/webapp.html, through core/embed.js) plays the onboarding by itself, tapping what this says with its finger
   marker: GO! and Claim! on the card, Claim Now! on the welcome reward, Mission complete's Claim! and the 2x offer's. null: wait (the 1, 2, 3,
   coins flying, a video, the App Store, a task coming in). "done" when the onboarding has run its course. A fresh one for every run. */
function onboardingStory() {
  const q = (sel) => document.querySelector(sel);
  return () => {
    const s = onboarding.state;
    if (!s || !s.card || s.card === "on") return "done";
    if (s.busy || s.wait || s.flying || s.step === "intro") return null;
    if (s.popup) return q(".ob-pop.on .ob-btn");
    if (s.card === "offer" && !onboarding.videoReady) return "done";   // no video: the offer cannot be taken
    return q(".ob-card .ob-btn:not(:disabled)");
  };
}

/* ---------- around the screens: the debug dashboard and the website's web-app page ----------
   The onboarding's groups in the debug dashboard (core/debug.js): where to start it from (the flow's scenarios) and "No ad available": no
   rewarded video loads (as when the ad network has none), so the video icons go and the 2x coins offer cannot be taken (the states A1 and
   A2). What it returns is how the web-app page runs it (core/embed.js): a first-time player's onboarding, with the story above. main.js
   calls it once. */
export function onboardingFeature(nav) {
  const start = (scenario) => { player.set("first"); onboarding.start(scenario); if (nav.path !== "/") nav.go("/"); };
  const groups = () => {
    const s = onboarding.state;
    debug.set("onboarding", { title: "Onboarding", scope: ["/"], items: Object.entries(FLOW.scenarios).map(([id, sc]) => ({
      label: sc.name, pick: !!s && s.scenario === id, run: () => start(id) })) });
    debug.set("onboarding-ads", { title: "Onboarding: rewarded video", scope: ["/"], items: [
      { label: "No ad available", pick: onboarding.noAd, run: () => onboarding.setNoAd(!onboarding.noAd) }] });
  };
  groups();
  onboarding.subscribe(groups);
  return { id: "onboarding", name: "Onboarding", machine: onboarding, scenario: () => onboarding.state && onboarding.state.scenario,
    setup: () => player.set("first"), story: onboardingStory };
}

function Frag({ children }) { return children; }
