/* The Treasure Trove's popups and its claim moment, over every screen (the layer #overlay holds: main.js), drawn from the event's state
   (core/trove.js; the page is screens/trove.js). Figma, page "Home · Components and screen", section "Treasure Trove flow components":

     Trove/Popup (Layout = Progress, Missed, Notify, Won), 1074 x 2394 over the dim, its card at 687: Get More! on the Home before 2000
       (the emerald bar and the barrel), You're in! on the page at 2000 (Qualification Passed and the full barrel), Keep Going! on the Home
       after it (the bar and its X), You won! when the event ends (the pot and the prize, what the player collected, their share and all
       players'), Oh no! when it ends short of 2000 (the fox, Qualification Missed: Okay!, or Notify me! with notifications off, the title
       in a speech bubble). Its parts: Trove/Popup card (the card with the forest), Trove/Popup art, Trove/Qualification, Trove/Emerald bar
       (ui/emerald-bar.js) and Onboarding/Button (the onboarding's .ob-btn, Size = Popup).
     Trove/Claim: Claim! puts the prize over the Home, the pot and the amount glowing, and the money flies from the pot to Cash out (the
       cash-out's wallet gets it: core/cashout.js), the top strip lit over the dim.

   Each part is drawn in Figma pixels of the popup (1074 wide; --u in trove.css's .tpx), the card's top as 0 (Figma y 687). The Storybook
   shows them with the same functions: Qualification, PopupCard, PopupArt, TrovePopup and TroveClaim. */
import { html, useState, useEffect, useRef, useLayoutEffect } from "../../vendor/htm-preact.js";
import { trove, GOAL, countOf, partOf, totalOf, prizeOf } from "../core/trove.js";
import { useStore } from "../core/store.js";
import { cashout } from "../core/cashout.js";
import { fmt } from "../core/format.js";
import { reducedMotion } from "../core/platform.js";
import { press, Fragment } from "../ui/kit.js";
import { EmeraldBar } from "../ui/emerald-bar.js";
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

// the speech bubble of Oh no! with notifications off (Figma "Bubble": a white rounded box and its tail, one shape)
const Bubble = () => html`<svg class="f tp-bubble" style=${at(280, 55, 504, 207)} viewBox="280 55 504 207" aria-hidden="true">
  <rect x="280" y="55" width="504" height="169" rx="82" /><path d="M625 187h114l-57 72z" />
</svg>`;

/** a popup (Figma "Trove/Popup"): layout is progress, missed, notify or won (Figma Layout), with its properties:
      title, text               the title (Get More!, Keep Going!, You’re in!; Oh no! and You won! are the layout's own) and the words
      bar, count, done          the emerald bar (Bar) and its count, how full it is      passed: Qualification Passed (Passed)
      close                     the X (Close)          art: barrel, full, fox or none (the Art instance)
      button, tone              the button's words and colour: claim (green) or go (blue) (the Button instance)
      prize, collected, share, total   You won's prize and its three lines
    off: the buttons do nothing (it is on its way in or out); onButton, onClose: what they do. Drawn from its card's top. */
export function TrovePopup({ layout = "progress", title = "Get More!", text = "Only 750 left to collect", bar = true, count = "1250 /  2000", done = 1250 / GOAL,
  passed = false, close = false, art = "barrel", button = "Keep Playing", tone = "claim",
  prize = "$0.56", collected = "3,080", share = "0.014%", total = "22,000,000", off = false, onButton = noop, onClose = noop }) {
  const oh = layout === "missed" || layout === "notify";
  const heading = layout === "won" ? "You won!" : oh ? "Oh no!" : title;
  return html`<div class=${"tp-card-area " + layout}>
    <${PopupCard} />
    ${layout === "notify" && html`<${Bubble} />`}
    <h2 class="t c tp-title" style=${at(59, 71, 956, null, 100)}>${heading}</h2>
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
    ${layout === "won" && html`<${Fragment}>
      <span class="f tp-box" style=${at(144, 270, 786, 392)}></span>
      <img class="f" style=${at(96, 235, 433.6, 384.8)} src=${A("pot.webp")} alt="" />
      <p class="t c trv-num tp-prize" style=${at(470, 387.5, 420, null, 100)}>${prize}</p>
      <dl class="f tp-box tp-stats" style=${at(144, 706, 786, 300)}>
        <div><dt>You collected</dt><dd><img src=${A("emerald.webp")} alt="" />${collected}</dd></div>
        <div><dt>Your share</dt><dd>${share}</dd></div>
        <div><dt>All players</dt><dd><img src=${A("emerald.webp")} alt="" />${total}</dd></div>
      </dl>
    </${Fragment}>`}
    <button class=${"f ob-btn tp-btn " + tone} style=${at(129, 1145, 817, 184)} disabled=${off} onClick=${press(onButton)}>${button}</button>
  </div>`;
}

/** the claim moment (Figma "Trove/Claim", 1074 x 2394 over the Home): the pot and the prize glowing green (Prize); the money flies
    from the pot to Cash out. Drawn from the top of the screen. */
export const TroveClaim = ({ prize = "$0.56", potRef }) => html`<div class="tp-claim-art">
  <img class="f tp-pot" style=${at(361.6, 967, 433.6, 384.8)} src=${A("pot.webp")} alt="" ref=${potRef} />
  <p class="t c tp-won" style=${at(147, 1290, 780, null, 100)}>${prize}</p>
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

// the card a little smaller on a short screen, so the whole of it fits (Figma's card is 1406 tall, its centre 193 under the screen's)
function useFit(host) {
  const [k, setK] = useState(1);
  useLayoutEffect(() => {
    const f = () => { const r = host.current && host.current.getBoundingClientRect(); if (r && r.width) setK(Math.min(1, (r.height / (r.width / 1074) - 2 * 193 - 80) / 1406)); };
    f(); addEventListener("resize", f);
    return () => removeEventListener("resize", f);
  }, []);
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
      share: (partOf(s) * 100).toFixed(3) + "%", total: fmt.coins(totalOf(s)) };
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
  const host = useRef(null), k = useFit(host);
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
  const pot = useRef(null), [hole, setHole] = useState(null);
  useEffect(() => {
    if (!on) return;
    // the top strip stays lit over the dim, so the money is seen landing in Cash out
    const head = rectOf(".layer.on .hm-head"), host = pot.current && pot.current.closest(".tpx");
    if (head && host) { const b = host.getBoundingClientRect(); setHole({ x: head.x - b.left, y: head.y - b.top, w: head.w, h: head.h }); }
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
  return html`<div class=${"tp-claim" + (on ? " on" : "") + (hole ? " holed" : "")} style=${dim} role="status" aria-label=${`${fmt.cash(v.prize)} added to your cash`}>
    <span class="tp-hole"></span>
    <${TroveClaim} prize=${fmt.cash(v.prize)} potRef=${pot} />
  </div>`;
}
