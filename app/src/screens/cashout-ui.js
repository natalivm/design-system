/* What the cash-out looks like on the real Home (the logic is core/cashout.js): the sheet over the dimmed Home, the History in it, and the
   success sheet. They are the design system's components (design-system/components, the co-* classes in components.css, which the build
   copies in from bundle.css), the same ones the Figma page "Home - Cash out" is drawn from, at their 393 px size and scaled to this screen.
   What they say is not written here: it is FLOW (design-system/cashout-flow.json, shared with the native app); this file is how it looks.

   Where the design-system code and the Figma page differ, this follows Figma: the converting sheet keeps the info row; the buttons stay
   solid while cashing out; the History pill sits 8 under the subtitle and the buttons 24 under the info row; the bulb is Figma's Icon/Tip
   (cashout.css). */
import { html, useState, useEffect, useLayoutEffect, useRef } from "../../vendor/htm-preact.js";
import { cashout, cash, clock, mode, sheetOf, waitLeft } from "../core/cashout.js";
import { FLOW } from "../core/cashout-flow.js";
import { rich } from "../core/onboarding.js";
import { hm, useRemaining } from "../core/clock.js";
import { press } from "../ui/kit.js";

const A = (f) => "assets/cashout/" + f;
const HERO = { earned: "earned", limit: "earned", empty: "empty", success: "success" };
const STATUS = { paid: "success", pending: "pending", failed: "failed" };   // the list's colour classes
const ALERT = html`<svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><circle cx="10" cy="10" r="8.25" stroke="currentColor" stroke-width="1.5" /><path d="M10 5.5v5.5" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" /><circle cx="10" cy="14" r="1.1" fill="currentColor" /></svg>`;
const bold = (str) => rich(str).map(([t, k]) => (k ? html`<b>${t}</b>` : t));

// the state, redrawn on every change. It also redraws once when it starts listening: a change made between the first draw and then (the
// state viewer opening a state as the app starts) would otherwise be missed.
export function useCashout() {
  const [, tick] = useState(0);
  useEffect(() => { const f = () => tick((n) => n + 1); const off = cashout.subscribe(f); f(); return off; }, []);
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
      ${sh.history && html`<div class="co-hero-slot"><button type="button" class="co-pill co-pill-glass" disabled=${s.cashing} onClick=${press(() => cashout.history())}><img src=${A("history.svg")} alt="" />${FLOW.historyPill}</button></div>`}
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
      <button type="button" class="co-btn" disabled=${s.cashing} onClick=${press(secondary)}>${sh.secondary}</button>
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
    <div class="cox-hh">
      <button type="button" class="cox-back" onClick=${press(() => cashout.back())}>${h.back}</button>
      <h2>${h.title}</h2>
    </div>
    <div class="co-list" role="list">${rows.map((r, i) => html`<div class="co-list-row" role="listitem" key=${i}>
      <div class="co-list-main"><span class="co-list-title">${r.date}</span><span class=${"co-list-meta is-" + STATUS[r.status]}>${h.status[r.status]}</span></div>
      <span class="co-list-amount">${cash(r.amount)}</span>
    </div>`)}</div>
  </div>`;
}
