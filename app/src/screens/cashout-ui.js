/* What the cash-out looks like on the real Home (the logic is core/cashout.js): the sheet over the dimmed Home, the History in it, and the
   success sheet. They are the Figma page "Home - Cash out"'s components (the co-* classes, in app/cashout.css), at their 393 px size and
   scaled to this screen. What they say is not written here: it is FLOW (design-system/cashout-flow.json); this file is how it is put
   together. */
import { html, useState, useEffect, useLayoutEffect, useRef } from "../../vendor/htm-preact.js";
import { cashout, clock, mode, sheetOf, waitLeft } from "../core/cashout.js";
import { fmt } from "../core/format.js";
import { FLOW } from "../core/cashout-flow.js";
import { rich } from "../core/onboarding.js";
import { become } from "../core/player.js";
import { debug } from "../core/debug.js";
import { hm, useRemaining } from "../core/clock.js";
import { press } from "../ui/kit.js";
import { useStore } from "../core/store.js";

const A = (f) => "assets/cashout/" + f;
const STATUS = { paid: "success", pending: "pending", failed: "failed" };   // the list's colour classes
const ALERT = html`<svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><circle cx="10" cy="10" r="8.25" stroke="currentColor" stroke-width="1.5" /><path d="M10 5.5v5.5" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" /><circle cx="10" cy="14" r="1.1" fill="currentColor" /></svg>`;
const LOCK = html`<svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><rect x="3.75" y="8.75" width="12.5" height="8.5" rx="2" stroke="currentColor" stroke-width="1.5" /><path d="M6.75 8.75V6.5a3.25 3.25 0 0 1 6.5 0v2.25" stroke="currentColor" stroke-width="1.5" /><circle cx="10" cy="13" r="1.1" fill="currentColor" /></svg>`;
/** the words with their **bold** runs bold (the flow writes them so) */
export const bold = (str) => rich(str).map(([t, k]) => (k ? html`<b>${t}</b>` : t));
/** $10 for a whole amount, $9.50 otherwise: the first cash out's minimum as people say it */
export const whole = (n) => (n % 1 ? fmt.cash(n) : "$" + n);

// the state, redrawn on every change
export function useCashout() {
  useStore(cashout);
  return cashout.state;
}

// a clock that redraws once a second while it is on screen
function useNow(on) {
  const [now, set] = useState(Date.now);
  useEffect(() => { if (!on) return; set(Date.now()); const t = setInterval(() => set(Date.now()), 1000); return () => clearInterval(t); }, [on]);
  return now;
}

/* ---------- the layer over the Home ---------- */
export function CashoutLayer() {
  const s = useCashout();
  const open = !!s.view;
  const ref = useRef(null);
  const [g, setG] = useState({ k: 1, h: 852 });
  const [mounted, setMounted] = useState(open), [on, setOn] = useState(false);
  useEffect(() => {   // in with a slide, out the same way: the layer stays until the sheet has gone
    if (open) {
      setMounted(true);
      const r = requestAnimationFrame(() => requestAnimationFrame(() => setOn(true)));
      return () => cancelAnimationFrame(r);
    }
    setOn(false);
    const t = setTimeout(() => setMounted(false), 420);
    return () => clearTimeout(t);
  }, [open]);
  useLayoutEffect(() => {
    const host = ref.current && ref.current.parentElement;
    if (!host) return;
    const fit = () => { const r = host.getBoundingClientRect(), k = r.width / 393; setG({ k, h: r.height / k }); };
    fit();
    const ro = new ResizeObserver(fit); ro.observe(host);
    return () => ro.disconnect();
  }, [mounted]);
  useEffect(() => {
    if (!open) return;
    const key = (e) => { if (e.key === "Escape") { if (s.view === "history") cashout.back(); else if (s.view === "success") cashout.done(); else cashout.close(); } };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [open, s.view]);
  if (!mounted) return null;
  const view = s.view || "sheet";
  return html`<div class=${"cox" + (on ? " on" : "")} ref=${ref} style=${`--k:${g.k};transform:scale(${g.k});height:${g.h}px`}>
    <div class="cox-scrim" onClick=${() => (s.view === "success" ? cashout.done() : s.view === "history" ? cashout.back() : cashout.close())}></div>
    <${SheetFrame} layer label=${view === "history" ? FLOW.history.title : "Cash out"}>
      ${view === "history" ? html`<${HistorySheet} paid=${s.paid} onBack=${() => cashout.back()} key="history" />` : html`<${Sheet} s=${s} key=${"sheet-" + (view === "success" ? "success" : mode(s) === "pending" || mode(s) === "empty" ? "zero" : "money")} />`}
    </${SheetFrame}>
  </div>`;
}

/* ---------- Play on the website: what a player taps next ----------
   The web-app page (tools/src/webapp.html, through core/embed.js) plays the cash-out by itself, tapping these with its finger marker: Cash
   out on the Home; on the sheet, a look at the History (where it has one) and Back, then Cash out and, when the money is on its way, Done;
   with nothing to cash out, Back to home. null: wait (the sheet sliding in, the payout spinning). "done" once it is back on the Home. A
   fresh one for every run. */
function cashoutStory() {
  const q = (sel) => document.querySelector(sel);
  let opened = false, looked = false;
  return () => {
    const s = cashout.state;
    if (s.cashing) return null;
    if (!s.view) {
      if (opened) return "done";
      const b = q(".hm-cash"); if (b) opened = true;
      return b;
    }
    if (s.view === "history") return q(".cox.on .co-back");
    if (s.view === "success") return q(".cox.on .co-btn-filled");
    if (sheetOf(s).history && !looked) { const h = q(".cox.on .co-pill"); if (h) looked = true; return h; }
    const m = mode(s);
    return q(m === "earned" || m === "limit" ? ".cox.on .co-btn-filled" : ".cox.on .co-btn:not(.co-btn-filled)");
  };
}

/* ---------- around the screens: the debug dashboard and the website's web-app page ----------
   The "Cash out" group in the debug dashboard (core/debug.js) starts any of the flow's scenarios, each on the Home with its balance. What it
   returns is how the web-app page runs it (core/embed.js): on the Home of a player of a week (become() in core/player.js), and the story
   above. main.js calls it once. */
export function cashoutFeature(nav) {
  const group = () => debug.set("cashout", { title: "Cash out", scope: ["/"], items: Object.entries(FLOW.scenarios).map(([id, sc]) => ({
    label: sc.name, pick: cashout.state.scenario === id, run: () => { cashout.start(id); nav.home(); } })) });
  group();
  cashout.subscribe(group);
  return { id: "cashout", name: "Cash out", machine: cashout, scenario: () => cashout.state.scenario,
    setup: () => become("week"), story: cashoutStory };
}

/* ---------- the components, as the Figma page names them (its section "5 · Components") ----------
   Each draws what it is given and knows nothing of the run, so the Storybook shows them one by one (storybook/stories/cashout/); the sheet
   and the History below give them the run's state. A Figma property is a prop of the same meaning. */
const nop = () => {};

/** Pill: the small pill with an icon (Figma's Icon swap: the app has Icon/History). Style = Solid (green) or Glass (on the green hero).
    off: it does not answer (while the sheet is cashing out). */
export function Pill({ label, glass = false, icon = "history.svg", off = false, onClick = nop }) {
  return html`<button type="button" class=${"co-pill" + (glass ? " co-pill-glass" : "")} aria-disabled=${off ? "true" : null} onClick=${off ? null : press(onClick)}><img src=${A(icon)} alt="" />${label}</button>`;
}

/** AmountHero: the balance card at the top of the sheet. State = Earned and Success (green, money) or Empty (navy, nothing yet); the
    History pill (history: its label) on the one that has it. */
export function AmountHero({ state, eyebrow, amount, sub, history, off = false, onHistory = nop }) {
  return html`<section class=${"co-hero co-hero-" + state} aria-label=${eyebrow + " " + amount}>
    <div class="co-hero-eyebrow">${eyebrow}</div>
    <div class="co-hero-amount">${amount}</div>
    ${sub && html`<div class="co-hero-sub">${sub}</div>`}
    ${history && html`<div class="co-hero-slot"><${Pill} label=${history} glass off=${off} onClick=${onHistory} /></div>`}
  </section>`;
}

/** InfoRow: the bulb and a line, its **bold** runs in bold */
export function InfoRow({ text }) {
  return html`<div class="co-info" role="note">
    <div class="co-info-tile" aria-hidden="true"><img src=${A("tip-bulb.png")} alt="" /></div>
    <p class="co-info-text">${bold(text)}</p>
  </div>`;
}

/** Countdown, Size = Card: the time left (Time text, "3:14:03") under its caption; left is the same in seconds. The converting sheet's
    hero. (Size = Inline, the clock alone in a line, is not drawn by the app.) */
export function Countdown({ caption, time, left }) {
  return html`<div class="co-count co-count-card" role="timer" aria-label=${caption + " " + time}>
    <div class="co-count-caption">${caption}</div>
    <time class="co-count-value" datetime=${"PT" + left + "S"}>${time}</time>
  </div>`;
}

/** HistoryRow: a payout, its Date and Amount (text) and its Status: paid (green), pending (grey) or failed (red) */
export function HistoryRow({ date, amount, status }) {
  return html`<div class="co-list-row" role="listitem">
    <div class="co-list-main"><span class="co-list-title">${date}</span><span class=${"co-list-meta is-" + STATUS[status]}>${FLOW.history.status[status]}</span></div>
    <span class="co-list-amount">${amount}</span>
  </div>`;
}

/** HistoryList: the payouts, newest first. paid: the amount of a payout just made (Figma's Payout just made), today's pending row on top. */
export function HistoryList({ paid = null, entries = FLOW.history.entries }) {
  const rows = (paid ? [{ date: FLOW.history.today, status: "pending", amount: paid }] : []).concat(entries);
  return html`<div class="co-list" role="list">${rows.map((r, i) => html`<${HistoryRow} key=${i} date=${r.date} amount=${fmt.cash(r.amount)} status=${r.status} />`)}</div>`;
}

/** HistoryHeader: Back on the left, the title in the middle */
export function HistoryHeader({ onBack = nop }) {
  return html`<div class="co-hh">
    <button type="button" class="co-back" onClick=${press(onBack)}>${FLOW.history.back}</button>
    <h2 class="co-hh-title">${FLOW.history.title}</h2>
  </div>`;
}

/** The sheet itself, white with its grabber, around a CashoutSheet or a HistorySheet. On the Home it also has its place and its slide
    (layer: cox-sheet). */
export function SheetFrame({ label, layer = false, children }) {
  return html`<section class=${"co-sheet" + (layer ? " cox-sheet" : "")} role="dialog" aria-modal="true" aria-label=${label}>
    <div class="co-grabber" aria-hidden="true"></div>
    ${children}
  </section>`;
}

/** InlineMessage (Figma "InlineMessage": Tone = Danger or Info; Icon, a swap: Icon/Alert, Icon/Info or Icon/Lock): a line on the sheet with
    its mark, in the tone's colours. Tone Danger is the Limit message (the alert), Tone Info the Locked sheet's (the lock). Icon/Info is
    the alert's mark in the ink. */
export const InlineMessage = ({ tone = "info", icon = tone === "danger" ? "alert" : "info", children }) =>
  html`<div class=${"co-msg co-msg-" + tone} role=${tone === "danger" ? "alert" : "status"}>${icon === "lock" ? LOCK : ALERT}<span>${children}</span></div>`;

/** CashoutSheet: what the sheet holds. State = Earned (the money: Cash out), Pending (the Countdown card while the last payout converts),
    Empty (nothing yet: Play games), Locked (under the first cash out's minimum, the cash onboarding's player: Almost there!, the amount
    out of the minimum, goal, and how much is left, toGo, with the lock; Play games) or Success (the money on its way: Done, its one
    button); limit: the cap's message (Figma's Limit message), on Earned. The words are the flow's (FLOW.sheets[state], Locked's
    FLOW.first); amount, time and left, and convert (the Home's "Convert in", "3h 45m") are given. cashing: Cash out spins and the rest
    does not answer. */
export function CashoutSheet({ state, limit = false, amount, time, left, convert, goal = "$10", toGo = "", cashing = false, onHistory = nop, onPrimary = nop, onSecondary = nop }) {
  const locked = state === "locked", sh = locked ? FLOW.first.sheet : FLOW.sheets[state];
  const sub = sh.sub && sh.sub.replace(/\{amount\}/g, amount).replace("{goal}", goal);
  return html`<div class="cox-body co-anim-fade">
    ${state === "pending" ? html`<${Countdown} caption=${sh.eyebrow} time=${time} left=${left} />` : html`<${AmountHero} state=${locked ? "empty" : state} eyebrow=${sh.eyebrow} amount=${amount} sub=${sub} history=${sh.history && FLOW.historyPill} off=${cashing} onHistory=${onHistory} />`}
    ${locked && html`<${InlineMessage} tone="info" icon="lock">${bold(FLOW.first.left.replace("{left}", toGo))}</${InlineMessage}>`}
    ${sh.info && html`<${InfoRow} text=${FLOW.info.replace("{convert}", convert)} />`}
    ${limit && html`<${InlineMessage} tone="danger">${FLOW.limit}</${InlineMessage}>`}
    <div class="co-sheet-actions">
      <button type="button" class="co-btn co-btn-filled co-btn-full" disabled=${cashing} aria-busy=${cashing ? "true" : null} onClick=${press(onPrimary)}>
        ${cashing ? html`<span class="co-spinner" aria-hidden="true"></span>${FLOW.cashing}` : sh.primary}
      </button>
      ${sh.secondary && html`<button type="button" class="co-btn" aria-disabled=${cashing ? "true" : null} onClick=${cashing ? null : press(onSecondary)}>${sh.secondary}</button>`}
    </div>
  </div>`;
}

/** HistorySheet: what the sheet holds on the History, HistoryHeader over HistoryList */
export function HistorySheet({ paid = null, onBack = nop }) {
  return html`<div class="cox-body co-anim-fade">
    <${HistoryHeader} onBack=${onBack} />
    <${HistoryList} paid=${paid} />
  </div>`;
}

/* ---------- the run's sheet: CashoutSheet in the state the run is in ---------- */
function Sheet({ s }) {
  const m = mode(s), success = s.view === "success";
  const convert = useRemaining("convert", 60);   // "3h 45m" in the info row follows the Home's Convert in, by the minute
  const now = useNow(m === "pending"), left = waitLeft(s, now);   // the converting clock, every second
  return html`<${CashoutSheet} state=${m === "limit" ? "earned" : m} limit=${m === "limit"} amount=${fmt.cash(success ? s.paid || 0 : s.balance)}
    time=${clock(left)} left=${left} convert=${hm(convert)} goal=${whole(s.min)} toGo=${fmt.cash(Math.max(0, s.min - s.balance))} cashing=${s.cashing}
    onHistory=${() => cashout.history()} onPrimary=${success ? () => cashout.done() : m === "earned" || m === "limit" ? () => cashout.cashOut() : () => cashout.playGames()}
    onSecondary=${() => cashout.close()} />`;
}
