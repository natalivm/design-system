/* What the cash-out looks like on the real Home (the logic is core/cashout.js): the sheet over the dimmed Home, the History in it, and the
   success sheet. They are the Figma page "Home - Cash out"'s components (the co-* classes, in app/cashout.css), at their 393 px size and
   scaled to this screen. What they say is not written here: it is FLOW (design-system/cashout-flow.json, shared with the native app); this
   file is how it is put together. */
import { html, useState, useEffect, useLayoutEffect, useRef } from "../../vendor/htm-preact.js";
import { cashout, cash, clock, mode, sheetOf, waitLeft } from "../core/cashout.js";
import { FLOW } from "../core/cashout-flow.js";
import { rich, onboarding } from "../core/onboarding.js";
import { player } from "../core/player.js";
import { debug } from "../core/debug.js";
import { hm, useRemaining } from "../core/clock.js";
import { press } from "../ui/kit.js";
import { useStore } from "../core/store.js";

const A = (f) => "assets/cashout/" + f;
const HERO = { earned: "earned", limit: "earned", empty: "empty", success: "success" };
const STATUS = { paid: "success", pending: "pending", failed: "failed" };   // the list's colour classes
const ALERT = html`<svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><circle cx="10" cy="10" r="8.25" stroke="currentColor" stroke-width="1.5" /><path d="M10 5.5v5.5" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" /><circle cx="10" cy="14" r="1.1" fill="currentColor" /></svg>`;
const bold = (str) => rich(str).map(([t, k]) => (k ? html`<b>${t}</b>` : t));

// the state, redrawn on every change
export function useCashout() {
  useStore(cashout);
  return cashout.state;
}

// a clock that redraws once a second while it is on screen
function useNow(on) {
  const [now, set] = useState(Date.now);
  useEffect(() => { if (!on) return; const t = setInterval(() => set(Date.now()), 1000); return () => clearInterval(t); }, [on]);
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
    <section class="co-sheet cox-sheet" role="dialog" aria-modal="true" aria-label=${view === "history" ? FLOW.history.title : "Cash out"}>
      <div class="co-grabber" aria-hidden="true"></div>
      ${view === "history" ? html`<${History} s=${s} key="history" />` : html`<${Sheet} s=${s} key=${"sheet-" + (view === "success" ? "success" : mode(s) === "pending" || mode(s) === "empty" ? "zero" : "money")} />`}
    </section>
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
   returns is how the web-app page runs it (core/embed.js): on the Home of a player of a week, with no onboarding over it, and the story
   above. main.js calls it once. */
export function cashoutFeature(nav) {
  const group = () => debug.set("cashout", { title: "Cash out", scope: ["/"], items: Object.entries(FLOW.scenarios).map(([id, sc]) => ({
    label: sc.name, pick: cashout.state.scenario === id, run: () => { cashout.start(id); if (nav.path !== "/") nav.go("/"); } })) });
  group();
  cashout.subscribe(group);
  return { id: "cashout", name: "Cash out", machine: cashout, scenario: () => cashout.state.scenario,
    setup: () => { player.set("week"); onboarding.stop(); }, story: cashoutStory };
}

/* ---------- the sheet: CashoutSheet, in the state the run is in ---------- */
function Sheet({ s }) {
  const m = mode(s), sh = sheetOf(s), success = s.view === "success";
  const convert = useRemaining("convert", 60);   // "3h 45m" in the info row follows the Home's Convert in, by the minute
  const amount = success ? cash(s.paid || 0) : cash(s.balance);
  const primary = success ? () => cashout.done() : m === "earned" || m === "limit" ? () => cashout.cashOut() : () => cashout.playGames();
  const secondary = success ? () => cashout.done() : () => cashout.close();
  return html`<div class="cox-body co-anim-fade">
    ${m === "pending" ? html`<${Converting} s=${s} eyebrow=${sh.eyebrow} />` : html`<section class=${"co-hero co-hero-" + HERO[m]} aria-label=${sh.eyebrow + " " + amount}>
      <div class="co-hero-eyebrow">${sh.eyebrow}</div>
      <div class="co-hero-amount">${amount}</div>
      ${sh.sub && html`<div class="co-hero-sub">${sh.sub}</div>`}
      ${sh.history && html`<div class="co-hero-slot"><button type="button" class="co-pill co-pill-glass" aria-disabled=${s.cashing ? "true" : null} onClick=${s.cashing ? null : press(() => cashout.history())}><img src=${A("history.svg")} alt="" />${FLOW.historyPill}</button></div>`}
    </section>`}
    ${sh.info && html`<div class="co-info" role="note">
      <div class="co-info-tile" aria-hidden="true"><img src=${A("tip.png")} alt="" /></div>
      <p class="co-info-text">${bold(FLOW.info.replace("{convert}", hm(convert)))}</p>
    </div>`}
    ${m === "limit" && !success && html`<div class="co-msg co-msg-danger" role="alert">${ALERT}<span>${FLOW.limit}</span></div>`}
    <div class="co-sheet-actions">
      <button type="button" class="co-btn co-btn-filled co-btn-full" disabled=${s.cashing} aria-busy=${s.cashing ? "true" : null} onClick=${press(primary)}>
        ${s.cashing ? html`<span class="co-spinner" aria-hidden="true"></span>${FLOW.cashing}` : sh.primary}
      </button>
      <button type="button" class="co-btn" aria-disabled=${s.cashing ? "true" : null} onClick=${s.cashing ? null : press(secondary)}>${sh.secondary}</button>
    </div>
  </div>`;
}

// the converting sheet's hero: the design system's Countdown card, counting down every second
function Converting({ s, eyebrow }) {
  const now = useNow(true), left = waitLeft(s, now), text = clock(left);
  return html`<div class="co-count co-count-card" role="timer" aria-label=${eyebrow + " " + text}>
    <div class="co-count-caption">${eyebrow}</div>
    <time class="co-count-value" datetime=${"PT" + left + "S"}>${text}</time>
  </div>`;
}

/* ---------- the History: HistoryHeader over HistoryList ---------- */
function History({ s }) {
  const h = FLOW.history;
  const rows = (s.paid ? [{ date: h.today, status: "pending", amount: s.paid }] : []).concat(h.entries);
  return html`<div class="cox-body co-anim-fade">
    <div class="co-hh">
      <button type="button" class="co-back" onClick=${press(() => cashout.back())}>${h.back}</button>
      <h2 class="co-hh-title">${h.title}</h2>
    </div>
    <div class="co-list" role="list">${rows.map((r, i) => html`<div class="co-list-row" role="listitem" key=${i}>
      <div class="co-list-main"><span class="co-list-title">${r.date}</span><span class=${"co-list-meta is-" + STATUS[r.status]}>${h.status[r.status]}</span></div>
      <span class="co-list-amount">${cash(r.amount)}</span>
    </div>`)}</div>
  </div>`;
}
