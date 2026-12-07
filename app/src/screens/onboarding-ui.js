/* What the onboarding looks like on the real Home (the logic is core/onboarding.js), from the Figma flow on the page "Home - Onboarding"
   (the parts: section "Onboarding components" 31830:5441; the states: the frames in a row above it, I1 31803:12823 to A3 31920:111952). Two places: the card that sits above the Tasks, Money Safe and Roulette tiles
   (MissionCard: the tasks one at a time, Mission complete, the 2x coins offer and the boost on), and a layer over the Home (OnboardingLayer:
   the dim with its line and the hand, the 1, 2, 3, the welcome reward, the double offers, and the waits for the App Store and a video).

   Everything is in the Home's own system (home.css): Figma pixels times --u, placed with the numbers Figma gives (--x, --y, --w, --h and --fs
   on .f and .t, relative to the card), the type scale, and the colours of the shared palette (--p-..., as in Figma). The parts
   repeat, so each is drawn once here and used everywhere it appears: the purple Card, the Dots, the action Button with its VideoIcon, the
   Coins amount, the light Pill (plain, or with the clock and a time), the Starburst, the 2X COINS title, the no-wifi sign and the
   Countdown. Every claim button lights up on a loop until it is pressed (.ob-btn.hint). What they say is FLOW (design-system/onboarding-flow.json);
   this file is how it looks. The cash version (a run with cash on, the player "First-time player, cash": core/first-cash.js) is the same
   card titled Get your $5!, each task's coins as cash (Coins with Cash on), the welcome reward in cash (the bills in place of the coin
   pile), and a coach step on the first cash out's bar after it (BarCoach); the bar itself and its popups are screens/first-cash-ui.js. */
import { html, useState, useEffect, useLayoutEffect, useRef } from "../../vendor/htm-preact.js";
import { onboarding, hooks, MISSIONS, payOf } from "../core/onboarding.js";
import { firstCash } from "../core/first-cash.js";
import { fmt } from "../core/format.js";
import { FLOW } from "../core/onboarding-flow.js";
import { hms } from "../core/clock.js";
import { press, Fragment, useCount } from "../ui/kit.js";
import { reducedMotion } from "../core/platform.js";
import { rectOf, fly } from "../ui/fly.js";
import { A, H, at, VideoIcon, Button, Dots, Coins, CashPile, Pill, Starburst, TwoX, Card, NoWifi, Countdown, CloseIcon, WaitLine, CoachLine, Hand, Dim, TaskIcon } from "../ui/onboarding-parts.js";
import { ClockIcon } from "../ui/screen-head.js";
import { useStore } from "../core/store.js";
import { debug } from "../core/debug.js";
import { become, startAs } from "../core/player.js";

hooks.rect = rectOf;
hooks.fly = fly;   // the coins that fly to the balance are the app's own (ui/fly.js), as every claim on the Home flies them

const fill = (str, vars) => str.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m));

export function useOnboarding() {
  useStore(onboarding);
  return onboarding.state;
}


/* ---------- the card on the Home ---------- */
export function MissionCard() {
  const s = useOnboarding();
  useStore(firstCash);
  if (!s || !s.card) return null;
  // the cash version: Get your $5! goes once the first cash out is ready, or made (the 2x coins stays: it is about coins)
  if (s.cash && (s.card === "tasks" || s.card === "complete") && (firstCash.ready || (firstCash.state && firstCash.state.paid))) return null;
  const C = { tasks: TasksCard, complete: CompleteCard, offer: BoostCard, on: BoostCard }[s.card];
  return html`<section class="hm-sec ob-sec" aria-label="Your tasks"><${C} s=${s} key=${s.card === "on" ? "offer" : s.card} /></section>`;
}

export function TasksCard({ s }) {
  const done = s.m.filter((x) => x === "claimed").length;
  return html`<${Card} h=${342}>
    <h3 class="t ob-title" style=${at(42, 32, null, null, 36)}>${s.cash ? FLOW.cash.title : FLOW.card.title}</h3>
    <${Dots} x=${762} y=${26} done=${done} />
    <${TaskRow} s=${s} i=${s.t} key=${s.t} />
  </${Card}>`;
}

/** one task: its icon, what to do, the coins and the button; Claimed! (green, with a pop) once it is claimed */
function TaskRow({ s, i }) {
  // the button names the task (Task 2, blue) while it comes in and while its coins fly; otherwise GO!, or Claim! once it is played
  const m = MISSIONS[i], st = s.m[i], naming = st === "next" || (st === "go" && s.busy) || (s.flying && st !== "claimed");
  const claim = st === "claim" && !naming, ad = claim && onboarding.videoReady;
  // every Claim! lights up on a loop until it is pressed
  const hint = claim && !s.busy;
  const label = naming ? fill(FLOW.card.label, { n: i + 1 }) : claim ? FLOW.card.claim : FLOW.card.go;
  return html`<div class=${"ob-row " + st}>
    <span class="f ob-panel" style=${at(14, 112, 1009, 215)}></span>
    <span class="ob-in">
      <${TaskIcon} kind=${m.icon} />
      <span class="t ob-what" style=${at(258, 141, null, null, 48)}>${m.title}</span>
      ${m.game && html`<span class="t ob-game" style=${at(258, 215, null, null, 42)}>in ${m.game}</span>`}
      <${Coins} x=${717} y=${121} n=${s.cash ? fmt.cash(payOf(s, i)) : m.coins} cash=${s.cash} flyId=${"task" + i} />
      <${Button} x=${678} y=${221} tone=${claim ? "claim" : "go"} label=${label} ad=${ad} hint=${hint} coach="go"
        disabled=${s.busy || st === "next" || st === "claimed"} onClick=${() => onboarding.pressTask()} />
    </span>
    ${st === "claimed" && html`<span class="t c ob-claimed" style=${at(14, 181, 1009, null, 60)} role="status">${FLOW.card.claimed}</span>`}
  </div>`;
}

export function CompleteCard({ s }) {
  const ad = onboarding.videoReady;
  return html`<${Card} h=${273} cls="done">
    <img class="f ob-art" style=${at(-4, -14, 298, 269)} src=${A("fox-done.webp")} alt="" />
    <h3 class="t ob-title" style=${at(351, 27, null, null, 36)}>${FLOW.complete.title}</h3>
    <${Dots} x=${761} y=${24} done=${MISSIONS.length} />
    <${Pill} x=${387} y=${140} w=${617}><${Coins} x=${38} y=${1} n=${s.cash ? fmt.cash(payOf(s)) : FLOW.complete.coins} cash=${s.cash} flyId="complete" /></${Pill}>
    <${Button} x=${698} y=${137} big tone="claim" label=${FLOW.complete.claim} ad=${ad} hint=${!s.busy} disabled=${s.busy} onClick=${() => onboarding.claimComplete()} />
  </${Card}>`;
}

/** the 2x coins: the offer (for a video), then It's ON with the boost's clock; scrolled down it folds into one line, at the top it opens.
    With no video ready the offer cannot be taken: the no-wifi sign is where the fox and the starburst were, and the message says why, on
    the purple (Figma A2); it folds too, to the sign, the message and Connecting… (A3). Folded, the card is the thin bar, Size=Thin (Figma
    D8, A3): its parts move to the thin bar's places (.ob-mv), the starburst shrinks to 205 wide with its word on 48, the clock leaves its
    pill. s: the onboarding's state (its card, compact, left, busy); compact goes on when the Home is scrolled down past 40 px and off back
    at the top. The 2x coins is the onboarding's only: a player of a week has none. */
export function BoostCard({ s }) {
  const on = s.card === "on", ad = onboarding.videoReady, small = s.compact && (on || !ad), ref = useRef(null), B = FLOW.boost;
  const art = on || ad;   // the fox and the starburst
  const folded = useRef(s.compact); folded.current = s.compact;
  useEffect(() => {
    if (!on && ad) return;   // the offer with a video does not fold
    const sc = ref.current && ref.current.closest(".hm-scroll");
    if (!sc) return;
    const k = () => sc.getBoundingClientRect().width / 1074;
    const f = () => { if (!folded.current && sc.scrollTop > 40 * k()) onboarding.setCompact(true); else if (folded.current && sc.scrollTop <= 2) onboarding.setCompact(false); };
    sc.addEventListener("scroll", f, { passive: true });
    return () => sc.removeEventListener("scroll", f);
  }, [on, ad]);
  // the fox pops with a spring (.fox.back in app/onboarding.css) when the boost goes on (back on the Home after its video) and each time
  // the folded card opens again: a new picture each time, so it plays anew
  const opens = useRef({ small, on, n: 0 });
  if ((opens.current.small && !small) || (!opens.current.on && on)) opens.current.n++;
  opens.current.small = small; opens.current.on = on;
  const back = opens.current.n;
  const why = navigator.onLine === false ? FLOW.video.offline : FLOW.video.noBoost;
  return html`<div ref=${ref}><${Card} h=${small ? 121 : 342} cls=${"boost" + (on ? " on" : "") + (small ? " small" : "") + (art ? "" : " novideo")}>
    ${art ? html`<img class=${"f ob-art fox" + (back ? " back" : "")} key=${"fox" + back} style=${at(-10, -14, 381, 356)} src=${A("fox-boost.webp")} alt="" />`
      : html`<span class="ob-mv wifi" style=${small ? "--mx:50;--my:18.9;--ms:.48" : "--mx:80;--my:84"}><${NoWifi} x=${0} y=${0} w=${200} /></span>`}
    <span class="t ob-title lim" style=${at(406, 27, null, null, 36)}>${B.title}</span>
    <span class="ob-mv twox" style=${small ? "--mx:85;--my:7" : "--mx:384;--my:94"}><${TwoX} x=${0} y=${0} /></span>
    ${art && html`<span class="ob-mv star" style=${small ? "--mx:453;--my:-39" : "--mx:738;--my:-34"}><${Starburst} x=${0} y=${0} w=${small ? 205.24 : 300} fs=${small ? 48 : 72} word=${on ? B.on : B.offer} /></span>`}
    ${on ? html`<span class="ob-mv clock" style=${small ? "--mx:717;--my:29.5" : "--mx:356;--my:203"}>${small
        ? html`<${ClockIcon} cls="f" style="--x:0;--y:0;--w:62;--h:62;color:var(--p-white)" /><span class="t ob-thin-time" style="--x:66;--y:4.5;--fs:42">${hms(s.left)}</span>`
        : html`<${Pill} x=${0} y=${0} w=${373} time=${hms(s.left)} />`}</span>`
      : ad ? html`
        <${Pill} x=${356} y=${203} w=${648} time=${fill(B.length, {})} />
        <${Button} x=${694} y=${200} big tone="claim" label=${B.claim} ad hint=${!s.busy} disabled=${s.busy} onClick=${() => onboarding.takeBoost()} />`
      : small ? html`
        <span class="t ob-novideo msg" style=${at(190, 9.5, 411, 102, 36)} role="status">${why}</span>
        <${Pill} x=${636} y=${9.5} w=${373}><span class="t c ob-novideo" style=${at(0, 0, 373, 102, 36)}>${FLOW.video.connecting}</span></${Pill}>`
      : html`<span class="t ob-novideo msg" style=${at(396, 203, 568, 102, 36)} role="status">${why}</span>`}
  </${Card}></div>`;
}

/* ---------- the layer over the Home: the dim and its line, the 1, 2, 3, the welcome reward, the waits ---------- */
export function OnboardingLayer({ scroller }) {
  const s = useOnboarding();
  if (!s) return null;
  return html`<div class="ob-layer">
    ${(s.step === "intro" || s.step === "coach") && html`<${Coach} s=${s} scroller=${scroller} key=${"coach" + s.t} />`}
    ${s.step === "bar" && html`<${BarCoach} />`}
    <${PopupHost} s=${s} />
    ${s.wait && html`<${Wait} s=${s} />`}
  </div>`;
}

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
    // the Home scrolls so the card is in the middle of the screen (the top bar stays where it is), then everything is placed. The 1, 2, 3
    // and the coach lines need not be where the card rests on the Home: in the middle, the line above it and the hand under it have room
    let wait = 40;
    const c = card(), root = document.querySelector(".screen.home");
    if (sc && c && root) {
      const r = c.getBoundingClientRect(), R = root.getBoundingClientRect();
      const top = Math.max(0, Math.min(sc.scrollHeight - sc.clientHeight, sc.scrollTop + (r.top + r.bottom) / 2 - (R.top + R.bottom) / 2));
      if (Math.abs(top - sc.scrollTop) > 2) { sc.scrollTo({ top, behavior: reducedMotion() ? "auto" : "smooth" }); wait = reducedMotion() ? 40 : 480; }
      sc.style.overflowY = "hidden";   // what is lit must not move
    }
    t = setTimeout(place, wait);
    addEventListener("resize", place);
    return () => { dead = true; clearTimeout(t); removeEventListener("resize", place); if (sc) sc.style.overflowY = ""; };
  }, [s.t, s.step]);
  if (!g) return null;
  const line = intro ? FLOW.coach.intro : s.t === 0 ? FLOW.coach.first : fill(FLOW.coach.next, { n: s.t + 1 });
  return html`<${Fragment}>
    <${Dim} x=${g.x} y=${g.y} w=${g.w} h=${g.h} H=${g.H} shut=${intro} />
    <${CoachLine} key=${line} line=${line} intro=${intro} top=${g.y - (intro ? 70 : 53)} />
    ${intro ? html`<${IntroCard} x=${g.x + 3} y=${g.y - 17} dots=${s.dots} />` : html`<${Hand} x=${g.bx + 68} y=${g.by + 63} />`}
  </${Fragment}>`;
}

/** the cash version's coach step on the first cash out's bar (under the top strip, screens/first-cash-ui.js), after the welcome reward:
    the dim with the bar lit, the line above it, the hand under it pointing up, and Tap to go NEXT at the foot; a tap anywhere goes on
    (to the ask for notifications). The bar is in the top bar, so nothing scrolls */
function BarCoach() {
  const [g, setG] = useState(null);
  useLayoutEffect(() => {
    let dead = false;
    const place = () => {
      const root = document.querySelector(".screen.home"), b = document.querySelector('[data-fc="row"]');
      if (dead || !root || !b) return;
      const R = root.getBoundingClientRect(), u = R.width / 1074, r = b.getBoundingClientRect();
      setG({ x: (r.left - R.left) / u, y: (r.top - R.top) / u, w: r.width / u, h: r.height / u, H: R.height / u });
    };
    const t = setTimeout(place, 40);
    addEventListener("resize", place);
    return () => { dead = true; clearTimeout(t); removeEventListener("resize", place); };
  }, []);
  if (!g) return null;
  return html`<div class="ob-tap" role="button" tabindex="0" aria-label=${FLOW.cash.next} onClick=${press(() => onboarding.barNext())}
      onKeyDown=${(e) => { if (e.key === "Enter" || e.key === " ") onboarding.barNext(); }}>
    <${Dim} x=${g.x} y=${g.y} w=${g.w} h=${g.h} H=${g.H} />
    <${CoachLine} line=${FLOW.cash.coach} top=${g.y - 26} />
    <${Hand} x=${g.x + g.w * 0.42} y=${g.y + g.h - 18} />
    <p class="t c ob-next" style=${at(0, g.H - 330, 1074, null, 42)}>${FLOW.cash.next}</p>
  </div>`;
}

// the card, big, for the 1, 2, 3: the fox and the three dots filling
export const IntroCard = ({ x, y, dots }) => html`<div class="ob-intro" style=${`left:calc(${x} * var(--u));top:calc(${y} * var(--u))`}>
  <span class="f ob-intro-bg" style=${at(0, 0, 1038, 354)}></span>
  <img class="f ob-intro-fox" style=${at(0, -14, 360, 368)} src=${A("fox-intro.webp")} alt="" />
  <${Dots} x=${437} y=${107} done=${dots} big />
</div>`;

/* ---------- the popups: the welcome reward, the double offers ---------- */
// a popup stays a moment after it is done with, so it fades out
function PopupHost({ s }) {
  const [last, setLast] = useState(null);
  useEffect(() => {
    if (s.popup) { setLast(s.popup); return; }
    const t = setTimeout(() => setLast(null), 300);
    return () => clearTimeout(t);
  }, [s.popup]);
  const kind = s.popup || last;
  if (!kind) return null;
  return kind === "reward" ? html`<${Reward} s=${s} live=${!!s.popup} />` : html`<${DoubleOffer} s=${s} kind=${kind} live=${s.popup === kind} key=${kind} />`;
}

// a popup is h Figma pixels tall: on a screen shorter than that (and a margin) it is drawn smaller, whole (the first cash out's popups too)
export function useFit(h) {
  const [k, setK] = useState(1);
  useLayoutEffect(() => {
    const f = () => { const r = document.querySelector(".screen.home"); if (!r) return; const R = r.getBoundingClientRect(); setK(Math.min(1, (R.height / (R.width / 1074) - 120) / h)); };
    f(); addEventListener("resize", f);
    return () => removeEventListener("resize", f);
  }, [h]);
  return k;
}
// true from the frame after it is drawn, so it comes in with its transition
export function useShown() {
  const [on, setOn] = useState(false);
  useEffect(() => { const r = requestAnimationFrame(() => requestAnimationFrame(() => setOn(true))); return () => cancelAnimationFrame(r); }, []);
  return on;
}

export function Reward({ s, live }) {
  const R = FLOW.reward, cash = !!(s && s.cash), to = payOf(s, 0), ad = onboarding.videoReady;
  const n = useCount(to, { ms: 800, from: 0 });
  // +1000 Coins, counting up; the cash version's +$0.50, counting up the same way
  const amount = cash ? "+" + fmt.cash(n) : fill(R.amount, {}).replace(String(MISSIONS[0].coins), String(Math.round(n)));
  const on = useShown(), k = useFit(1647);
  return html`<div class=${"ob-pop" + (on && live ? " on" : "")} role="dialog" aria-modal="true" aria-label=${R.title}>
    <div class="ob-pop-body" style=${`--k:${k}`}>
      <h2 class="t c ob-pop-title" style=${at(0, 0, 1074, null, 100)}>${R.title}</h2>
      <span class="f ob-pop-art" style=${at(-3, 235, 1080, 748)} data-fly="reward">
        ${cash ? html`<${CashPile} x=${99} y=${160} />` : html`<img class="f" style=${at(99, 160, 881, 496)} src=${A("coin-pile.webp")} alt="" />`}
        <img class="f sparks" style=${at(138, 0, 826, 732)} src=${A("reward-sparks.webp")} alt="" />
      </span>
      <p class="t c ob-pop-amount" style=${at(0, 985, 1074, null, 100)} data-t=${amount}>${amount}</p>
      <p class="t c ob-pop-text" style=${at(80, 1212, 913, null, 60)}>${cash ? FLOW.cash.reward.text : R.text}</p>
      <button class=${"f ob-btn pop-btn go" + (ad ? " ad" : "") + (live && !s.busy ? " hint" : "")} style=${at(129, 1463, 817, 184)} disabled=${s.busy || !live}
          aria-label=${ad ? R.action + ", watch a video" : R.action} onClick=${press(() => onboarding.rewardOk())}>
        <span class="lbl">${R.action}</span>${ad ? html`<${VideoIcon} x=${0} y=${0} w=${96} h=${63} />` : null}
      </button>
    </div>
  </div>`;
}

/** The double offer, after a claim's video when another video is ready (Figma Onboarding/Double offer). Double Coins (kind "double", after
    Task 2's video and Mission complete's): the coins struck out and twice them under, GET DOUBLE. Double Time (kind "time", after the 2x
    offer's): the boost's length struck out and twice it, GET NOW! with the countdown. GET DOUBLE and GET NOW! play a video first; Claim and
    the X keep the reward as it was. Placed from the top of its card (Figma y 687), 1550 Figma pixels tall with the Claim under it. */
export function DoubleOffer({ s, kind, live }) {
  const D = FLOW.double, time = kind === "time", W = time ? D.time : D.coins, ad = onboarding.videoReady;
  const on = useShown(), k = useFit(1550), off = !live || s.busy;
  const last = useRef(0); if (s.offer) last.current = s.offer;   // the amount stays while it fades out
  const n = last.current;
  return html`<div class=${"ob-pop offer" + (on && live ? " on" : "")} role="dialog" aria-modal="true" aria-label=${W.title}>
    <div class="ob-pop-body" style=${`--k:${k};--bh:1550`}>
      <span class="f ob-offer-card" style=${at(59, 0, 956, 1406)}></span>
      <h2 class="t c ob-offer-title" style=${at(59, 71, 956, null, 100)}>${W.title}</h2>
      <button class="f ob-x" style=${at(920, 35, 62, 62)} aria-label=${D.close} disabled=${off} onClick=${press(() => onboarding.keep())}><${CloseIcon} /></button>
      <img class="f ob-offer-art" style=${at(96, 265, 881, 496)} src=${A("coin-pile.webp")} alt="" />
      ${time ? html`
        <${Starburst} x=${667} y=${502} word=${FLOW.boost.offer} />
        <${TwoX} x=${0} y=${838} w=${1074} fs=${100} />
        <span class="t c ob-for" style=${at(0, 995, 1074, 91, 72)}><${ClockIcon} cls="ob-for-clock" /><span>${W.for}</span><s>${W.was}</s><span>${W.now}</span></span>`
      : html`
        <p class="t c ob-was" style=${at(59, 796, 956, null, 100)}><s>+${n}</s></p>
        <p class="t c ob-doubled" style=${at(0, 943, 1074, 158, 100)}><b>+${2 * n}</b><img src=${H("top-coin.png")} alt="" /></p>`}
      <button class=${"f ob-btn pop-btn go" + (ad ? " ad" : "") + (time ? " timed" : "") + (off || !ad ? "" : " hint")} style=${at(129, 1145, 817, 184)}
          disabled=${off || !ad} aria-label=${ad ? W.action + ", watch a video" : W.action} onClick=${press(() => onboarding.takeDouble())}>
        <span class="lbl">${W.action}</span>${ad ? html`<${VideoIcon} x=${0} y=${0} w=${96} h=${63} />` : null}
      </button>
      ${time && html`<${Countdown} x=${149} y=${1156} n=${s.count} of=${D.time.seconds} />`}
      <button class="t c ob-keep" style=${at(59, 1474, 956, null, 60)} disabled=${off} onClick=${press(() => onboarding.keep())}>${D.claim}</button>
    </div>
  </div>`;
}

/* ---------- the waits: the game opening in the App Store, a rewarded video (a line over the dim) ---------- */
function Wait({ s }) {
  const store = s.wait === "store", m = MISSIONS[s.t] || {};
  return html`<${WaitLine} line=${store ? fill(FLOW.store, { game: m.game || "" }) : FLOW.video.title} />`;
}

/* ---------- Play on the website: what a player taps next ----------
   The web-app page (tools/src/webapp.html, through core/embed.js) plays the onboarding by itself, tapping what this says with its finger
   marker: GO! and Claim! on the card, Claim Now! on the welcome reward, Mission complete's Claim! and the 2x offer's, GET DOUBLE and GET
   NOW! on the double offers (Claim when no video is ready). null: wait (the 1, 2, 3,
   coins flying, a video, the App Store, a task coming in). "done" when the onboarding has run its course. A fresh one for every run. */
export function onboardingStory() {
  const q = (sel) => document.querySelector(sel);
  return () => {
    const s = onboarding.state;
    if (!s || !s.card || s.card === "on") return "done";
    if (s.busy || s.wait || s.flying || s.step === "intro") return null;
    if (s.popup) return q(".ob-pop.on .ob-btn:not(:disabled)") || q(".ob-pop.on .ob-keep:not(:disabled)");
    if (s.card === "offer" && !onboarding.videoReady) return "done";   // no video: the offer cannot be taken
    return q(".ob-card .ob-btn:not(:disabled)");
  };
}

/* ---------- around the screens: the debug dashboard and the website's web-app page ----------
   The onboarding's groups in the debug dashboard (core/debug.js): where to start it from (the flow's scenarios) and "No ad available": no
   rewarded video loads (as when the ad network has none), so the video icons go, no double offer comes and the 2x coins offer cannot be
   taken (the states A1, A2 and A3). What it returns is how the web-app page runs it (core/embed.js): a first-time player's onboarding, with the story above. main.js
   calls it once. */
export function onboardingFeature(nav) {
  const groups = () => {
    const s = onboarding.state;
    debug.set("onboarding", { title: "Onboarding", scope: ["/"], items: Object.entries(FLOW.scenarios).map(([id, sc]) => ({
      label: sc.name, pick: !!s && s.scenario === id, run: () => startAs(nav, "first", id) })) });
    debug.set("onboarding-ads", { title: "Onboarding: rewarded video", scope: ["/"], items: [
      { label: "No ad available", pick: onboarding.noAd, run: () => onboarding.setNoAd(!onboarding.noAd) }] });
  };
  groups();
  onboarding.subscribe(groups);
  return { id: "onboarding", name: "Onboarding", machine: onboarding, scenario: () => onboarding.state && onboarding.state.scenario,
    setup: () => become("first"), story: onboardingStory };
}

