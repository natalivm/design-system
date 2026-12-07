/* What the first cash out looks like on the real Home (the logic is core/first-cash.js), for the player of the cash onboarding: the product
   brief "Min cashout progress bar" and its prototype, drawn in our UI (the brief's drafts are "not final UI"). Three places:

     - the bar under the top strip (FirstCashBar, Figma "First cash out/Bar": State Progress or Ready), with its progress bar (Figma "First
       cash out/Progress bar", Part=Track and Part=Fill): the cash so far out of $10, filling with every cash gain; at $10 Ready! and Cash
       out. It is in the top bar, so it stays in sight as the Home scrolls and the bills always have somewhere to fly to. Gone once the
       first cash out is made.
     - the Turn on alerts card (AlertsCard, "First cash out/Alerts card"), under the onboarding's card while notifications are off
     - a layer over the Home (FirstCashLayer): Earn More With Notifications (NotifyPopup), the phone's own ask (SystemAsk), Attention!
       when the phone will not ask again (Attention), the phone's settings opening, and CONGRATS! when the first cash out is ready
       (UnlockedPopup)

   Everything is in the Home's own system (home.css): Figma pixels times --u, placed with at(), the type scale and the shared palette. The
   popups are the onboarding's (.ob-pop: the dim, the body that fits the screen, the pop in); their own look is app/first-cash.css. The
   words and amounts are FLOW.cash (design-system/onboarding-flow.json). */
import { html, useRef } from "../../vendor/htm-preact.js";
import { firstCash, hooks, CASH, GOAL, progressOf } from "../core/first-cash.js";
import { hooks as obHooks, onboarding } from "../core/onboarding.js";
import { cashout } from "../core/cashout.js";
import { player, become, startAs } from "../core/player.js";
import { fmt } from "../core/format.js";
import { debug } from "../core/debug.js";
import { useStore } from "../core/store.js";
import { press } from "../ui/kit.js";
import { rectOf, flyTo } from "../ui/fly.js";
import { A, H, at, CloseIcon, WaitLine } from "../ui/onboarding-parts.js";
import { useFit, useShown, onboardingStory } from "./onboarding-ui.js";
import { whole } from "./cashout-ui.js";

const BILL = H("cash.webp");
// the bills fly to the bar's track (the bar is in the top bar, so it is always there to fly to)
const toBar = (from, n) => flyTo(from, '[data-fc="bar"]', n, BILL);
hooks.rect = rectOf;
hooks.fly = toBar;
obHooks.flyCash = toBar;   // the onboarding's cash, the same way

const fill = (str, vars) => str.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m));

export function useFirstCash() {
  useStore(firstCash);
  useStore(cashout);
  return firstCash.state;
}

/* ---------- the components, as Figma would name them ---------- */

/** the bell (Figma "First cash out/Bell"): Look Gold on the card and the ask, Look Phone (look="phone") on the phone's ask */
export const Bell = ({ x, y, w = 84, look = "gold" }) => html`<svg class=${"f fc-bell" + (look === "phone" ? " phone" : "")} style=${at(x, y, w, w)} viewBox="0 0 24 24" aria-hidden="true">
  <path class="body" d="M12 2.2a1.6 1.6 0 0 1 1.6 1.6v.5a6.4 6.4 0 0 1 4.9 6.2v3.7l1.8 2.7a.9.9 0 0 1-.75 1.4H4.45a.9.9 0 0 1-.75-1.4l1.8-2.7v-3.7a6.4 6.4 0 0 1 4.9-6.2v-.5A1.6 1.6 0 0 1 12 2.2z" />
  <path class="clap" d="M9.4 19.4h5.2a2.6 2.6 0 0 1-5.2 0z" />
</svg>`;

/** what a notifications ask pays (Figma "First cash out/Reward chip"): Size Card on the Turn on alerts card, Size Big (big) on Earn More
    With Notifications and Attention!; amount: the words, "+$0.50" */
export const RewardChip = ({ x, y, amount, big = false, fc }) => big
  ? html`<span class="f fc-chip big" style=${at(x, y, 300, 110)} data-fc=${fc}><span class="t c" style=${at(0, 21, 300, null, 52)}>${amount}</span></span>`
  : html`<span class="f fc-chip" style=${at(x, y, 214, 80)} data-fc=${fc}><span class="t c" style=${at(0, 15, 214, null, 42)}>${amount}</span></span>`;

/** two sparkles by the $10 (they twinkle) */
const Sparkles = () => html`<span class="fc-sparks" aria-hidden="true">
  <svg class="f" style=${at(998, 4, 30, 30)} viewBox="0 0 10 10"><path d="M5 0C5.4 3.6 6.4 4.6 10 5 6.4 5.4 5.4 6.4 5 10 4.6 6.4 3.6 5.4 0 5 3.6 4.6 4.6 3.6 5 0z" /></svg>
  <svg class="f" style=${at(880, 62, 22, 22)} viewBox="0 0 10 10"><path d="M5 0C5.4 3.6 6.4 4.6 10 5 6.4 5.4 5.4 6.4 5 10 4.6 6.4 3.6 5.4 0 5 3.6 4.6 4.6 3.6 5 0z" /></svg>
</span>`;

/** the progress bar of the first cash out (Figma "First cash out/Progress bar", Part=Track and Part=Fill): the track at its full length,
    the fill as long as the cash so far (never under 6 %, so a start shows), each part with its one colour. The bills fly to the fill's
    end (data-fc="bar", a place, not drawn) */
export const ProgressBar = ({ x, y, w, h, done }) => {
  const d = Math.max(0.06, Math.min(1, done));
  return html`
    <span class="f fc-track" style=${at(x, y, w, h)}></span>
    <span class="f fc-fill" style=${at(x, y, w * d, h)}></span>
    <span class="f fc-tip" style=${at(x + w * d - h, y, h, h)} data-fc="bar"></span>`;
};

/** the bar under the top strip (Figma "First cash out/Bar"). State Progress: First cash out, the bar with its %, the $10; State Ready
    (the cash has reached $10): Ready!, the bar full with Cash out and the amount, the $10. Pressed, it opens the Cash out sheet (locked
    under $10, it says how far there is to go). pct: the % (text), done: 0 to 1, amount: the balance (Ready's), goal: "$10" */
export function FirstCashBar({ ready = false, pct = "0%", done = 0, amount = "$0.00", goal = "$10", bump = 0, onOpen }) {
  const B = CASH.bar;
  // bump: cash has landed (a count), and the bar gives a little: a glow that plays again for each
  return html`<button class=${"hm-btn fc-bar" + (ready ? " ready" : "")} data-fc="row"
      aria-label=${ready ? `${B.ready} ${B.action} ${amount}` : `${B.title}: ${pct} of ${goal}`} onClick=${press(onOpen)}>
    <span class=${"t fc-title" + (ready ? " ok" : "")} style=${at(34, 24, null, null, 36)}>${ready ? B.ready : B.title}</span>
    <${ProgressBar} x=${336} y=${24} w=${540} h=${48} done=${ready ? 1 : done} />
    <span class="t c fc-pct" style=${at(336, 24, 540, 48, 36)}>${ready ? `${B.action} ${amount}` : pct}</span>
    <span class="t c fc-goal" style=${at(890, 0, 130, 96, 60)}>${goal}</span>
    <${Sparkles} />
    ${bump ? html`<i class="fc-glow" key=${bump}></i>` : null}
  </button>`;
}

/** the Turn on alerts card (Figma "First cash out/Alerts card"): the bell, the words, what it pays and a red dot; pressed, the ask */
export function AlertsCard({ amount = "+$0.50", onOpen }) {
  return html`<button class="hm-btn hm-sec fc-alerts" data-fc="alerts" aria-label=${`${CASH.alerts.card}: ${amount}`} onClick=${press(onOpen)}>
    <${Bell} x=${34} y=${22} w=${84} />
    <span class="t fc-alerts-word" style=${at(142, 34, null, null, 48)}>${CASH.alerts.card}</span>
    <${RewardChip} x=${782} y=${24} amount=${amount} />
    <i class="f fc-dot" style=${at(1004, -12, 40, 40)}></i>
  </button>`;
}

/** Earn More With Notifications (Figma "First cash out/Notifications popup"): the fox with the phone, the bell, what it pays, why, Turn on
    & Get $0.50 and the X. Placed in a body 1450 Figma pixels tall, the card from 400 */
export function NotifyPopup({ amount = "$0.50", live = true, off = false, onTurnOn, onClose }) {
  const W = CASH.alerts, on = useShown(), k = useFit(1450);
  return html`<div class=${"ob-pop fc-pop" + (on && live ? " on" : "")} role="dialog" aria-modal="true" aria-label=${W.title}>
    <div class="ob-pop-body" style=${`--k:${k};--bh:1450`}>
      <span class="f fc-card" style=${at(59, 400, 956, 1030)}></span>
      <img class="f fc-art" style=${at(337, 0, 400, 543)} src=${"assets/referral/fox-phone.webp"} alt="" />
      <button class="f ob-x fc-x" style=${at(925, 435, 62, 62)} aria-label=${W.close} disabled=${off} onClick=${press(onClose)}><${CloseIcon} /></button>
      <h2 class="t c fc-pop-title" style=${at(157, 560, 760, null, 72)}>${W.title}</h2>
      <${Bell} x=${477} y=${775} w=${120} />
      <${RewardChip} big x=${387} y=${915} amount=${"+" + amount} fc="notify" />
      <p class="t c fc-note" style=${at(139, 1060, 796, null, 36)}>${W.note}</p>
      <button class=${"f ob-btn pop-btn go fc-turn" + (off ? "" : " hint")} style=${at(129, 1210, 817, 160)} disabled=${off} onClick=${press(onTurnOn)}>
        <span class="lbl">${fill(W.action, { cash: amount })}</span>
      </button>
    </div>
  </div>`;
}

/** the phone's own ask (Android's, drawn as the phone draws it: not ours to style): Allow BestPlay to send you notifications? Allow, Don't
    allow. A body 760 Figma pixels tall */
export function SystemAsk({ live = true, off = false, onAllow, onDeny }) {
  const W = CASH.alerts.system, on = useShown(), k = useFit(760);
  return html`<div class=${"ob-pop fc-pop sys" + (on && live ? " on" : "")} role="alertdialog" aria-modal="true" aria-label=${W.title}>
    <div class="ob-pop-body" style=${`--k:${k};--bh:760`}>
      <span class="f fc-sys" style=${at(119, 0, 836, 760)} data-fc="system"></span>
      <${Bell} x=${497} y=${56} w=${80} look="phone" />
      <p class="t c fc-sys-title" style=${at(179, 170, 716, null, 48)}>${W.title}</p>
      <button class="f fc-sys-btn fc-allow" style=${at(179, 420, 716, 130)} disabled=${off} onClick=${press(onAllow)}><span class="t c" style=${at(0, 37, 716, null, 42)}>${W.allow}</span></button>
      <button class="f fc-sys-btn" style=${at(179, 575, 716, 130)} disabled=${off} onClick=${press(onDeny)}><span class="t c" style=${at(0, 37, 716, null, 42)}>${W.deny}</span></button>
    </div>
  </div>`;
}

/** Attention! (Figma "First cash out/Attention"): the phone was told no, so it will not ask again; the way is its settings. The reward
    line says what turning them on pays. Open Settings and the X */
export function Attention({ amount = "$0.50", live = true, off = false, onSettings, onClose }) {
  const W = CASH.alerts.attention, on = useShown(), k = useFit(1000);
  return html`<div class=${"ob-pop fc-pop" + (on && live ? " on" : "")} role="dialog" aria-modal="true" aria-label=${W.title}>
    <div class="ob-pop-body" style=${`--k:${k};--bh:1000`}>
      <span class="f fc-card" style=${at(59, 0, 956, 1000)} data-fc="attention"></span>
      <button class="f ob-x fc-x" style=${at(925, 35, 62, 62)} aria-label=${CASH.alerts.close} disabled=${off} onClick=${press(onClose)}><${CloseIcon} /></button>
      <h2 class="t c fc-warn" style=${at(59, 70, 956, null, 100)}>${W.title}</h2>
      <p class="t c fc-text" style=${at(139, 260, 796, null, 42)}>${W.text}</p>
      <${RewardChip} big x=${387} y=${520} amount=${"+" + amount} />
      <button class=${"f ob-btn pop-btn go fc-settings" + (off ? "" : " hint")} style=${at(129, 740, 817, 160)} disabled=${off} onClick=${press(onSettings)}>
        <span class="lbl">${W.action}</span>
      </button>
    </div>
  </div>`;
}

/** CONGRATS! (Figma "First cash out/Unlocked popup"): the fox with the money over the blue card, the amount, Cash Out Now! and, under the
    card, Tap to continue (a tap anywhere else does it). A body 1400 Figma pixels tall */
export function UnlockedPopup({ amount = "$10.15", live = true, onCashOut, onContinue }) {
  const W = CASH.unlocked, on = useShown(), k = useFit(1400);
  return html`<div class=${"ob-pop fc-pop" + (on && live ? " on" : "")} role="dialog" aria-modal="true" aria-label=${W.title} onClick=${(e) => { if (!e.target.closest("button")) onContinue(); }}>
    <div class="ob-pop-body" style=${`--k:${k};--bh:1400`}>
      <span class="f fc-blue" style=${at(119, 430, 836, 820)}></span>
      <img class="f fc-art" style=${at(239, 0, 596, 538)} src=${A("fox-done.webp")} alt="" />
      <h2 class="t c ob-pop-amount fc-congrats" style=${at(119, 520, 836, null, 100)} data-t=${W.title}>${W.title}</h2>
      <p class="t c fc-ready" style=${at(119, 690, 836, null, 48)}>${W.text}</p>
      <p class="t c ob-pop-amount" style=${at(119, 790, 836, null, 100)} data-t=${amount}>${amount}</p>
      <button class="f ob-btn pop-btn claim hint fc-cashnow" style=${at(189, 1010, 696, 160)} onClick=${press(onCashOut)}>
        <span class="lbl">${W.action}</span>
      </button>
      <button class="t c fc-continue" style=${at(119, 1300, 836, null, 42)} onClick=${press(onContinue)}>${W.dismiss}</button>
    </div>
  </div>`;
}

/* ---------- on the Home: the run's bar, card and layer ---------- */

/** the bar as the run says (Home/Screen puts it under the top strip); null when there is none (another player, or after the first cash out) */
export function FirstCashRow() {
  const s = useFirstCash(), c = cashout.state;
  const last = useRef(c.balance), bump = useRef(0);
  if (c.balance > last.current) bump.current++;   // cash has landed: the bar gives a little (.fc-bar's pulse plays again)
  last.current = c.balance;
  if (!s || s.paid) return null;
  const done = progressOf();
  return html`<div class="fc-row"><${FirstCashBar} ready=${firstCash.ready} pct=${Math.floor(done * 100) + "%"} done=${done}
    amount=${fmt.cash(c.balance)} goal=${whole(GOAL)} bump=${bump.current} onOpen=${() => cashout.open()} /></div>`;
}

/** the Turn on alerts card while it is wanted: the run asked once, notifications are not on, no first cash out yet */
export function AlertsRow() {
  const s = useFirstCash();
  if (!s || s.paid || !s.asked || s.notif === "on") return null;
  return html`<${AlertsCard} amount=${"+" + fmt.cash(CASH.alerts.amount)} onOpen=${() => firstCash.ask("card")} />`;
}

/** the layer over the Home: the ask, the phone's ask, Attention!, the settings opening, CONGRATS! */
export function FirstCashLayer() {
  const s = useFirstCash(), c = cashout.state, amount = fmt.cash(CASH.alerts.amount);
  if (!s) return null;
  const kind = s.popup || null, off = s.busy;
  return html`<div class="ob-layer fc-layer">
    ${kind === "notify" && html`<${NotifyPopup} amount=${amount} off=${off} onTurnOn=${() => firstCash.turnOn()} onClose=${() => firstCash.close()} />`}
    ${kind === "system" && html`<${SystemAsk} off=${off} onAllow=${() => firstCash.allow()} onDeny=${() => firstCash.deny()} />`}
    ${kind === "attention" && html`<${Attention} amount=${amount} off=${off} onSettings=${() => firstCash.openSettings()} onClose=${() => firstCash.close()} />`}
    ${kind === "congrats" && html`<${UnlockedPopup} amount=${fmt.cash(c.balance)} onCashOut=${() => firstCash.cashOutNow()} onContinue=${() => firstCash.dismiss()} />`}
    ${s.wait === "settings" && html`<${WaitLine} line=${CASH.alerts.attention.wait} />`}
  </div>`;
}

/* ---------- Play on the website: what a player taps next ----------
   The onboarding's own story (screens/onboarding-ui.js), and this run's: the coach on the bar (a tap anywhere), Turn on & Get, Allow,
   Open Settings, Cash Out Now! and on the Cash out sheet Cash out and Done. "done" once the first cash out is made. */
function firstCashStory() {
  const q = (sel) => document.querySelector(sel), ob = onboardingStory();
  return () => {
    const s = firstCash.state, c = cashout.state;
    if (!s) return "done";
    if (c.cashing) return null;
    if (c.view === "success") return q(".cox.on .co-btn-filled");
    if (s.paid) return "done";
    if (c.view) return firstCash.ready ? q(".cox.on .co-btn-filled") : q(".cox.on .co-btn:not(.co-btn-filled)");
    if (s.busy || s.wait) return null;
    if (s.popup === "notify") return q(".fc-pop.on .fc-turn");
    if (s.popup === "system") return q(".fc-pop.on .fc-allow");
    if (s.popup === "attention") return q(".fc-pop.on .fc-settings");
    if (s.popup === "congrats") return q(".fc-pop.on .fc-cashnow");
    const o = onboarding.state;
    if (o && o.step === "bar") return q(".ob-tap");
    const next = ob();
    if (next !== "done") return next;
    if (firstCash.ready) return q(".fc-bar");
    return s.notif !== "on" && s.asked ? q(".fc-alerts") : "done";
  };
}

/* ---------- around the screens: the debug dashboard and the website's web-app page ----------
   "First cash out" in the debug dashboard: be the cash onboarding's player at a point of the bar (FLOW.cash.scenarios: none done, a few
   done, nearly there, ready, after the first cash out). While that player plays, two more: the notifications as they would be (not asked
   yet, off: the Turn on alerts card, on) and "make it happen": the Home's coins converting in 3 s (the bar moves) and the app opening again
   (CONGRATS! again while the first cash out waits). What it returns is how the web-app page runs it (core/embed.js, ?flow=firstcash).
   main.js calls it once. */
export function firstCashFeature(nav) {
  const groups = () => {
    const s = firstCash.state, mine = player.scenario === "cash" && !!s;
    debug.set("firstcash", { title: "First cash out", scope: ["/"], items: Object.entries(CASH.scenarios).map(([id, sc]) => ({
      label: sc.name, pick: mine && s.scenario === id, run: () => startAs(nav, "cash", id) })) });
    if (!mine) { debug.remove("firstcash-alerts"); debug.remove("firstcash-try"); return; }
    debug.set("firstcash-alerts", { title: "First cash out: notifications", scope: ["/"], items: [
      { label: "Not asked yet", pick: s.notif === "ask", run: () => firstCash.setNotif("ask") },
      { label: "Off (Turn on alerts)", pick: s.notif === "off", run: () => firstCash.setNotif("off") },
      { label: "On", pick: s.notif === "on", run: () => firstCash.setNotif("on") }] });
    debug.set("firstcash-try", { title: "First cash out: make it happen", scope: ["/"], items: [
      { label: `${CASH.convert.coins.toLocaleString("en-US")} coins convert in 3 s`, run: () => firstCash.convertSoon() },
      { label: "The app opens again", run: () => firstCash.appOpen() }] });
  };
  groups();
  firstCash.subscribe(groups);
  player.subscribe(groups);
  return { id: "firstcash", name: "First cash out", machine: firstCash, scenario: () => firstCash.state && firstCash.state.scenario,
    setup: () => become("cash"), story: firstCashStory };
}
