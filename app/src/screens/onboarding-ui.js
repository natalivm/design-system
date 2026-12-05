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
import { press, Fragment, useCount } from "../ui/kit.js";
import { reducedMotion } from "../core/platform.js";
import { rectOf, fly } from "../ui/fly.js";
import { A, at, VideoIcon, Button, Dots, Coins, Pill, Starburst, TwoX, Card } from "../ui/onboarding-parts.js";
import { useStore } from "../core/store.js";
import { debug } from "../core/debug.js";
import { become, startAs } from "../core/player.js";

hooks.rect = rectOf;
hooks.fly = fly;   // the coins that fly to the balance are the app's own (ui/fly.js), as every claim on the Home flies them

const fill = (str, vars) => str.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m));
/** a flow string as markup: **words** are the accent (the coach lines' green) */
const say = (str) => rich(str).map(([t, k]) => (k ? html`<em>${t}</em>` : t));

export function useOnboarding() {
  useStore(onboarding);
  return onboarding.state;
}


/* ---------- the card on the Home ---------- */
export function MissionCard() {
  const s = useOnboarding();
  if (!s || !s.card) return null;
  const C = { tasks: TasksCard, complete: CompleteCard, offer: BoostCard, on: BoostCard }[s.card];
  return html`<section class="hm-sec ob-sec" aria-label="Your tasks"><${C} s=${s} key=${s.card === "on" ? "offer" : s.card} /></section>`;
}

export function TasksCard({ s }) {
  const done = s.m.filter((x) => x === "claimed").length;
  return html`<${Card} h=${342}>
    <h3 class="t ob-title" style=${at(42, 32, null, null, 36)}>${FLOW.card.title}</h3>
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
  // a task with "hint" in the flow (Task 2) lights its Claim! with the video icon up on a loop until it is pressed
  const hint = ad && !s.busy && !!m.hint;
  const label = naming ? fill(FLOW.card.label, { n: i + 1 }) : claim ? FLOW.card.claim : FLOW.card.go;
  return html`<div class=${"ob-row " + st}>
    <span class="f ob-panel" style=${at(14, 112, 1009, 215)}></span>
    <span class="ob-in">
      ${ICON[m.icon]}
      <span class="t ob-what" style=${at(258, 141, null, null, 48)}>${m.title}</span>
      ${m.game && html`<span class="t ob-game" style=${at(258, 215, null, null, 42)}>in ${m.game}</span>`}
      <${Coins} x=${717} y=${121} n=${m.coins} flyId=${"task" + i} />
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
    <${Pill} x=${387} y=${140} w=${617}><${Coins} x=${38} y=${1} n=${FLOW.complete.coins} flyId="complete" /></${Pill}>
    <${Button} x=${698} y=${137} big tone="claim" label=${FLOW.complete.claim} ad=${ad} disabled=${s.busy} onClick=${() => onboarding.claimComplete()} />
  </${Card}>`;
}

/** the 2x coins: the offer (for a video), then It's ON with the boost's clock; scrolled down it folds into one line, at the top it opens */
export function BoostCard({ s }) {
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
  // the fox pops with a spring (.fox.back in app/onboarding.css) when the boost goes on (back on the Home after its video) and each time
  // the folded card opens again: a new picture each time, so it plays anew
  const opens = useRef({ small, on, n: 0 });
  if ((opens.current.small && !small) || (!opens.current.on && on)) opens.current.n++;
  opens.current.small = small; opens.current.on = on;
  const back = opens.current.n;
  const offline = navigator.onLine === false;
  return html`<div ref=${ref}><${Card} h=${small ? 164 : 342} cls=${"boost" + (on ? " on" : "") + (small ? " small" : "")}>
    <img class=${"f ob-art fox" + (back ? " back" : "")} key=${"fox" + back} style=${at(-10, -14, 381, 356)} src=${A("fox-boost.webp")} alt="" />
    <span class="t ob-title lim" style=${at(406, 27, null, null, 36)}>${B.title}</span>
    <span class="ob-mv twox" style=${small ? "--mx:45;--my:30" : "--mx:384;--my:94"}><${TwoX} x=${0} y=${0} /></span>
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
  const hole = `left:calc(${g.x} * var(--u));top:calc(${g.y} * var(--u));width:calc(${g.w} * var(--u));height:calc(${g.h} * var(--u))`;
  const block = (x, y, w, h) => html`<div class="ob-block" style=${`left:calc(${x} * var(--u));top:calc(${y} * var(--u));width:calc(${w} * var(--u));height:calc(${h} * var(--u))`}></div>`;
  return html`<${Fragment}>
    <div class=${"ob-hole" + (intro ? " shut" : "")} style=${hole}></div>
    ${intro ? html`<div class="ob-block all"></div>` : html`<${Fragment}>
      ${block(0, 0, 1074, g.y)}${block(0, g.y + g.h, 1074, g.H - g.y - g.h)}${block(0, g.y, g.x, g.h)}${block(g.x + g.w, g.y, 1074 - g.x - g.w, g.h)}
    </${Fragment}>`}
    <p class=${"ob-line" + (intro ? " intro" : "")} style=${`top:calc(${g.y - (intro ? 70 : 53)} * var(--u))`} role="status" key=${line}>${say(line)}</p>
    ${intro ? html`<${IntroCard} x=${g.x + 3} y=${g.y - 17} dots=${s.dots} />`
      : html`<img class="ob-hand" style=${`left:calc(${g.bx + 68} * var(--u));top:calc(${g.by + 63} * var(--u))`} src=${A("hand.webp")} alt="" />`}
  </${Fragment}>`;
}

// the card, big, for the 1, 2, 3: the fox and the three dots filling
export const IntroCard = ({ x, y, dots }) => html`<div class="ob-intro" style=${`left:calc(${x} * var(--u));top:calc(${y} * var(--u))`}>
  <span class="f ob-intro-bg" style=${at(0, 0, 1038, 354)}></span>
  <img class="f ob-intro-fox" style=${at(0, -14, 360, 368)} src=${A("fox-intro.webp")} alt="" />
  <${Dots} x=${437} y=${107} done=${dots} big />
</div>`;

/* ---------- the welcome reward ---------- */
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

export function Reward({ s, live }) {
  const R = FLOW.reward, n = Math.round(useCount(MISSIONS[0].coins, { ms: 800, from: 0 })), ad = onboarding.videoReady;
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

