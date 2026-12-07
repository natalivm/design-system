/* The Treasure Trove's popups and its claim moment, over every screen (the layer #overlay holds: main.js), drawn from the event's state
   (core/trove.js; the page is screens/trove.js). Figma, page "Home · Components and screen", section "Treasure Trove flow components":

     Trove/Popup (Layout = Progress, Missed, Notify, Won), 1074 x 2394 over the dim, its card at 687: Get More! on the Home before 2000
       (the emerald bar and the barrel), You're in! on the page at 2000 (Qualification Passed and the full barrel), Keep Going! on the Home
       after it (the bar and its X), You won! when the event ends (the title on the card's top in green/400, its foot a hill, Trove/Prize, and what the
       player collected, their share and all players' on three solid tiles: Trove/Stat, ui/trove-stat.js), Oh no! when it ends short of 2000 (the fox, Qualification
       Missed: Okay!, or Notify me! with notifications off; the title in a speech bubble). Its parts: Trove/Popup card (the card with the
       forest), Trove/Popup art, Trove/Qualification, Trove/Prize, Trove/Stat, Trove/Emerald bar (ui/emerald-bar.js) and Onboarding/Button (the
       onboarding's .ob-btn, Size = Popup).
     Trove/Prize: the pot of gold in the onboarding's reward sparks, the prize on a plaque under it; on You won! and on Trove/Claim, in the
       same place, so it stays put when Claim! is pressed.
     Trove/Claim: Claim! leaves the prize over the Home and the money flies from the pot to Cash out (the cash-out's wallet gets it:
       core/cashout.js), the top strip lit over the dim.

   Each part is drawn in Figma pixels of the popup (1074 wide; --u in trove.css's .tpx), the card's top as 0 (Figma y 687). The Storybook
   shows them with the same functions: Qualification, PopupCard, PopupArt, TrovePrize, TrovePopup and TroveClaim. */
import { html, useState, useEffect, useRef, useLayoutEffect } from "../../vendor/htm-preact.js";
import { trove, GOAL, countOf, partOf, totalOf, prizeOf } from "../core/trove.js";
import { useStore } from "../core/store.js";
import { cashout } from "../core/cashout.js";
import { fmt } from "../core/format.js";
import { reducedMotion } from "../core/platform.js";
import { press, Fragment } from "../ui/kit.js";
import { EmeraldBar } from "../ui/emerald-bar.js";
import { TroveStat, percent } from "../ui/trove-stat.js";
import { CloseIcon, at } from "../ui/onboarding-parts.js";
import { flyTo, rectOf } from "../ui/fly.js";

const A = (f) => "assets/trove/" + f;
const noop = () => {};

/** Qualification Passed (cyan) or Missed (red) (Figma "Trove/Qualification", Status, 549 x 99); x, y where it sits */
export const Qualification = ({ status = "passed", x = 0, y = 0 }) => html`<span class=${"f tp-qual " + status} style=${at(x, y, 549, 99)}>
  <span class="t c" style=${at(0, 20, 549, null, 48)}>Qualification ${status === "passed" ? "Passed" : "Missed"}</span>
</span>`;

/** the popup's card (Figma "Trove/Popup card", 956 x 1406): teal/600, the forest and its hill over the top (a picture, square: the card
    rounds it) */
export const PopupCard = ({ x = 59, y = 0 }) => html`<span class="f tp-card" style=${at(x, y, 956, 1406)}>
  <img class="f" style=${at(0, 0, 956, 1000)} src=${A("popup-forest.webp")} alt="" />
</span>`;

/** the picture in the popup (Figma "Trove/Popup art", Art = Barrel, Full barrel, Fox or None, 480 x 561, on its shadow) */
const ART = { barrel: "popup-barrel.webp", full: "popup-barrel-full.webp", fox: "popup-fox.webp" };
export const PopupArt = ({ art = "barrel", x = 0, y = 0 }) => (ART[art] ? html`<img class="f tp-art" style=${at(x, y, 480, 561)} src=${A(ART[art])} alt="" />` : null);

/** the prize (Figma "Trove/Prize", 826 x 751; Prize): the onboarding's reward sparks, the pot of gold and the plaque with the prize (teal/700
    rimmed in yellow/200, the amount Baloo 100 in the big yellow numbers, at least 560 wide); x, y where it sits; potRef: the pot, where
    the claimed money flies from */
export const TrovePrize = ({ prize = "$0.56", x = 124, y = 40, potRef }) => html`<span class="f tp-prize-art" style=${at(x, y, 826, 751)}>
  <img class="f tp-sparks" style=${at(0, 0, 826, 732)} src="assets/onboarding/reward-sparks.webp" alt="" />
  <img class="f tp-pot" style=${at(225, 134, 376, 467)} src=${A("pot.webp")} alt="" ref=${potRef} />
  <span class="tp-plaque" style=${at(0, 561, null, 190)}><span class="trv-num">${prize}</span></span>
</span>`;

// You won's head (Figma "Ribbon" > "Mask group"): the card's top in green/400, its foot the card's hill turned over (Figma "bg", the hill
// of Trove/Popup card mirrored), inside the card's rounded corners; the title is on it
const HILL = "M0 235.501C0 235.501 52.5 253.001 170.5 255.501C288.5 258.001 438 242.001 469 235.501C500 229.001 659.5 210.001 833 209.001C1006.5 208.001 1080 235.501 1080 235.501L1080 0H0Z";
const WonHead = () => html`<svg class="f tp-head" style=${at(59, 0, 956, 260)} viewBox="59 0 956 260" aria-hidden="true">
  <defs><clipPath id="tp-head-card"><rect x="59" width="956" height="1406" rx="70" /></clipPath></defs>
  <g clip-path="url(#tp-head-card)"><path transform="matrix(-1 0 0 1 1060 -11)" d=${HILL} /></g>
</svg>`;

// the speech bubble of Oh no! (Figma "Bubble": a white rounded box and its tail, one shape), the title teal/600 in it
const Bubble = () => html`<svg class="f tp-bubble" style=${at(280, 55, 504, 207)} viewBox="280 55 504 207" aria-hidden="true">
  <rect x="280" y="55" width="504" height="169" rx="82" /><path d="M625 187h114l-57 72z" />
</svg>`;

/** a popup (Figma "Trove/Popup"): layout is progress, missed, notify or won (Figma Layout), with its properties:
      title, text               the title (Get More!, Keep Going!, You’re in!; Oh no! and You won! are the layout's own) and the words
      bar, count, done          the emerald bar (Bar) and its count, how full it is      passed: Qualification Passed (Passed)
      close                     the X (Close)          art: barrel, full, fox or none (the Art instance)
      button, tone              the button's words and colour: claim (green) or go (blue) (the Button instance)
      prize, collected, share, total   You won's prize (Trove/Prize's Prize) and its three tiles (Trove/Stat, exposed: each one's Value)
    off: the buttons do nothing (it is on its way in or out); onButton, onClose: what they do. Drawn from its card's top. */
export function TrovePopup({ layout = "progress", title = "Get More!", text = "Only 750 left to collect", bar = true, count = "1250 /  2000", done = 1250 / GOAL,
  passed = false, close = false, art = "barrel", button = "Keep Playing", tone = "claim",
  prize = "$0.56", collected = "3,080", share = "0.0140%", total = "22,000,000", off = false, onButton = noop, onClose = noop }) {
  const oh = layout === "missed" || layout === "notify";
  const heading = layout === "won" ? "You won!" : oh ? "Oh no!" : title;
  return html`<div class=${"tp-card-area " + layout}>
    <${PopupCard} />
    ${oh && html`<${Bubble} />`}
    ${layout === "won" ? html`<${Fragment}>
      <${TrovePrize} prize=${prize} />
      <${WonHead} />
      <h2 class="t c tp-title tp-won-title" style=${at(129, 39, 816, null, 100)}>${heading}</h2>
    </${Fragment}>` : html`<h2 class="t c tp-title" style=${at(59, 71, 956, null, 100)}>${heading}</h2>`}
    ${close && html`<button class="f ob-x tp-x" style=${at(920, 35, 62, 62)} aria-label="Close" disabled=${off} onClick=${press(onClose)}><${CloseIcon} /></button>`}
    ${layout === "progress" && html`<${Fragment}>
      ${bar && html`<${EmeraldBar} x=${281} y=${223} count=${count} done=${done} />`}
      ${passed && html`<${Qualification} status="passed" x=${263} y=${228} />`}
      <${PopupArt} art=${art} x=${297} y=${352} />
      <p class="t c tp-text" style=${at(178, 933, 719, 192, 48)}>${text}</p>
    </${Fragment}>`}
    ${oh && html`<${Fragment}>
      <${PopupArt} art="fox" x=${297} y=${224} />
      <${Qualification} status="missed" x=${263} y=${742} />
      <p class="t c tp-text" style=${at(178, 873, 719, 250, 48)}>${text}</p>
    </${Fragment}>`}
    ${layout === "won" && html`<dl class="f tp-tiles" style=${at(119, 834, 836, 220)}>
      <${TroveStat} picture="Emerald" label="You collected" value=${collected} />
      <${TroveStat} picture="Pot" label="Your share" value=${share} />
      <${TroveStat} picture="Emeralds" label="All players" value=${total} />
    </dl>`}
    <button class=${"f ob-btn tp-btn " + tone} style=${at(129, 1145, 817, 184)} disabled=${off} onClick=${press(onButton)}>${button}</button>
  </div>`;
}

/** the claim moment (Figma "Trove/Claim", 1074 x 2394 over the Home): Trove/Prize where You won! had it (Prize); the money flies from
    the pot to Cash out. Drawn, as the popup, from the card's top, placed as the popup's card is (k: smaller on a short screen). */
export const TroveClaim = ({ prize = "$0.56", potRef, k = 1 }) => html`<div class="tp-body tp-claim-art" style=${`--k:${k}`}>
  <${TrovePrize} prize=${prize} potRef=${potRef} />
</div>`;

/* ---------- the layer: what the event's state puts up ---------- */

// shown while it is wanted, and a moment after, so it fades out; v is what it showed last; on: in place (after its first frame)
function useShown(value, ms = 320) {
  const last = useRef(value), open = !!value;
  if (open) last.current = value;
  const [mounted, setMounted] = useState(open), [on, setOn] = useState(false);
  useEffect(() => {
    if (open) { setMounted(true); const r = requestAnimationFrame(() => requestAnimationFrame(() => setOn(true))); return () => cancelAnimationFrame(r); }
    setOn(false);
    const t = setTimeout(() => setMounted(false), ms);
    return () => clearTimeout(t);
  }, [open]);
  return { v: last.current, show: open || mounted, on: on && open };
}

// the card a little smaller on a short screen, so the whole of it fits (Figma's card is 1406 tall, its centre 193 under the screen's);
// measured each time it is drawn (shown), and again when the window changes
function useFit(host, shown) {
  const [k, setK] = useState(1);
  useLayoutEffect(() => {
    const f = () => { const r = host.current && host.current.getBoundingClientRect(); if (r && r.width) setK(Math.min(1, (r.height / (r.width / 1074) - 2 * 193 - 80) / 1406)); };
    f(); addEventListener("resize", f);
    return () => removeEventListener("resize", f);
  }, [shown]);
  return k;
}

// the words of each popup, from the state (Figma's frames Trove 1, 5, 6, 7, 9 and 10)
const LEAVE = "Join early in the next event so you have more chances to get your prize";
function propsOf(s, kind) {
  const bar = { count: countOf(s.mine), done: Math.min(1, s.mine / GOAL) };
  switch (kind) {
    case "more": return { ...bar, title: "Get More!", text: `Only ${GOAL - s.mine} left to collect`, art: "barrel" };
    case "in": return { title: "You’re in!", text: "Hurray! You collected enough emeralds to qualify for the event", bar: false, passed: true, art: "full" };
    case "going": return { ...bar, title: "Keep Going!", text: "The more emeralds you get, the bigger your share!", close: true, art: "none" };
    case "won": return { layout: "won", button: "Claim!", prize: fmt.cash(prizeOf(s)), collected: fmt.coins(s.mine),
      share: percent(partOf(s)), total: fmt.coins(totalOf(s)) };
    case "missed": return { layout: "missed", text: LEAVE, button: "Okay!", tone: "go" };
    case "notify": return { layout: "notify", text: LEAVE, button: "Notify me!" };
  }
  return {};
}

/** the event's popups and claim, over every screen. nav: Keep Playing on the Home's reminders opens the Trove page */
export function TroveLayer({ nav }) {
  useStore(trove);
  const s = trove.state;
  return html`<${Fragment}>
    <${Popup} s=${s} nav=${nav} />
    <${Claim} s=${s} />
  </${Fragment}>`;
}

function Popup({ s, nav }) {
  const kind = s.on && s.popup;
  const { v, show, on } = useShown(kind && { kind, props: propsOf(s, kind) });
  const host = useRef(null), k = useFit(host, show);
  // the dialog takes the focus when it opens (so Tab reaches its buttons and Escape works), without a ring on a button nobody chose
  useEffect(() => { if (on && host.current && document.hasFocus()) host.current.focus({ preventScroll: true }); }, [on]);
  useEffect(() => {
    if (!on) return;
    const esc = (e) => { if (e.key === "Escape" && ["more", "in", "going"].includes(trove.state.popup)) trove.close(); };
    document.addEventListener("keydown", esc);
    return () => document.removeEventListener("keydown", esc);
  }, [on]);
  if (!show) return null;
  const toPage = () => { const p = nav.route && nav.route.pattern; if (p !== "/trove" && p !== "/events/trove") nav.go("/trove"); };
  const act = () => {
    const now = trove.state.popup;
    if (now === "won") trove.claim();
    else if (now === "notify") trove.notifyMe();
    else { trove.close(); if (now === "more" || now === "going") toPage(); }
  };
  const p = v.props;
  return html`<div class=${"tp-pop" + (on ? " on" : "")} ref=${host} tabindex="-1" role="dialog" aria-modal="true" aria-label=${p.layout === "won" ? "You won!" : p.layout ? "Oh no!" : p.title}>
    <div class="tp-body" style=${`--k:${k}`}>
      <${TrovePopup} ...${p} off=${!on} onButton=${act} onClose=${() => trove.close()} />
    </div>
  </div>`;
}

// Claim!: the prize over the Home, then the money flies from the pot to Cash out; the event is told when it has landed
function Claim({ s }) {
  const { v, show, on } = useShown(s.on && s.claim != null ? { prize: s.claim, run: s.run } : null);
  const pot = useRef(null), host = useRef(null), [hole, setHole] = useState(null);
  const k = useFit(host, show);
  useEffect(() => {
    if (!on) return;
    // the top strip stays lit over the dim, so the money is seen landing in Cash out
    const head = rectOf(".layer.on .hm-head"), layer = pot.current && pot.current.closest(".tpx");
    if (head && layer) { const b = layer.getBoundingClientRect(); setHole({ x: head.x - b.left, y: head.y - b.top, w: head.w, h: head.h }); }
    let gone = false;
    const t = setTimeout(() => {
      const from = rectOf(pot.current), prize = v.prize;
      flyTo(from, ".layer.on .hm-cash", 10, "assets/home/cash.webp").then(() => {
        if (gone) return;
        cashout.credit(prize);
        setTimeout(() => { if (!gone) trove.claimed(); }, reducedMotion() ? 200 : 700);
      });
    }, reducedMotion() ? 200 : 900);
    return () => { gone = true; clearTimeout(t); };
  }, [on]);
  if (!show) return null;
  const dim = hole ? `--hx:${hole.x}px;--hy:${hole.y}px;--hw:${hole.w}px;--hh:${hole.h}px` : "";
  return html`<div class=${"tp-claim" + (on ? " on" : "") + (hole ? " holed" : "")} style=${dim} ref=${host} role="status" aria-label=${`${fmt.cash(v.prize)} added to your cash`}>
    <span class="tp-hole"></span>
    <${TroveClaim} prize=${fmt.cash(v.prize)} potRef=${pot} k=${k} />
  </div>`;
}
