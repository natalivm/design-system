/* The cash-out on the real Home: the Cash out button on the top strip, the sheet it opens, the History in that sheet, and the sheet that
   says the money is on its way. It is a small state machine; the screens (screens/cashout-ui.js, the button in screens/home.js) only draw
   what it says and call its actions. The Figma page "Home - Cash out" draws every state, and design-system/cashout-flow.json says what each
   one says and where it goes: change the flow there (tools/build.py copies it into cashout-flow.js, the native app reads it too). This file
   is what happens, in what order.

   There is always a run, so the Home always has a balance to show: the wallet. It starts as the "earned" scenario, a first-time player's
   with the onboarding's amount (become() in core/player.js); the debug dashboard ("Cash out",
   cashoutFeature in screens/cashout-ui.js) and the website's web-app page (core/embed.js) start another.

   balance:  dollars to cash out (0 or more)          limit:  at the cap (the sheet says so in red)
   waitEnds: when the stars have converted again, after a payout (a time, 0 when not waiting)
   paid:     the payout just made, or null            view:   null (the Home) | "sheet" | "history" | "success"
   cashing:  the payout is on its way (the button spins) */
import { toast } from "../ui/toast.js";
import { FLOW } from "./cashout-flow.js";
import { createStore } from "./store.js";

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: FLOW.currency });
/** 2.81 -> "$2.81" */
export const cash = (n) => usd.format(n);
const two = (n) => String(n).padStart(2, "0");
/** 11643 -> "3:14:03", the clock on the converting sheet */
export function clock(secs) {
  const s = Math.max(0, Math.floor(secs));
  return s >= 3600 ? `${Math.floor(s / 3600)}:${two(Math.floor(s % 3600 / 60))}:${two(s % 60)}` : `${Math.floor(s / 60)}:${two(s % 60)}`;
}

const STATE = Object.fromEntries(FLOW.states.map((x) => [x.id, x]));
const BY_KEY = Object.fromEntries(FLOW.states.map((x) => [x.key, x.id]));   // the build gave every state a key of its own (cashout_key)
const SHOW_PAYOUT_MS = 2500;   // a run opened at "cashing out" (S3) stays there long enough to be seen, then goes on as a real one

let S = null;
let runs = 0;
const store = createStore(), emit = store.emit;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const alive = (s) => S === s;

/** seconds until the stars have converted again (0 when not waiting) */
export const waitLeft = (s, now = Date.now()) => (s.waitEnds ? Math.max(0, Math.ceil((s.waitEnds - now) / 1000)) : 0);

/** which sheet: "earned" | "limit" | "empty" | "pending" | "success". Money wins over the clock: a player who earned again can cash out. */
export function mode(s) {
  if (s.view === "success") return "success";
  if (s.balance > 0) return s.limit ? "limit" : "earned";
  return waitLeft(s) > 0 ? "pending" : "empty";
}
/** the sheet's words: the flow's sheets are earned, empty, pending and success; at the cap it is the earned one */
export const sheetOf = (s) => FLOW.sheets[mode(s) === "limit" ? "earned" : mode(s)];

// where the player is, as the build's key for a state (cashout_key in tools/build.py works it out the same way)
function key(s) {
  if (!s.view) return "home:" + (s.balance > 0 ? "money" : "zero");
  if (s.view === "success") return "success";
  if (s.view === "history") return "history:" + (s.paid ? "paid" : "none");
  if (s.cashing) return "sheet:cashing";
  return "sheet:" + mode(s);
}

function fresh(scenario) {
  const sc = FLOW.scenarios[scenario];
  if (!sc) throw new Error(`cashout: no scenario "${scenario}" in cashout-flow.json`);
  return { id: ++runs, scenario, balance: sc.balance, limit: sc.limit, waitEnds: sc.wait ? Date.now() + sc.wait * 1000 : 0, paid: sc.paid, view: null, cashing: false };
}

// when the clock runs out the converting sheet becomes the empty one: say so then, not every second (the sheet keeps its own clock)
function watchWait(s) {
  const left = waitLeft(s);
  if (left > 0) setTimeout(() => { if (alive(s)) { emit(); watchWait(s); } }, left * 1000 + 50);
}

async function pay(s, ms) {
  s.cashing = true; emit();
  await sleep(ms);
  if (!alive(s) || !s.cashing) return;
  s.paid = s.balance; s.balance = 0; s.limit = false; s.cashing = false;
  s.waitEnds = Date.now() + FLOW.timers.wait * 1000; watchWait(s);
  s.view = "success"; emit();
}

function begin(scenario) { S = fresh(scenario); watchWait(S); return S; }
begin("earned");

export const cashout = {
  get state() { return S; },
  subscribe: store.subscribe,
  get version() { return store.version; },

  /** a new run as one of the flow's scenarios (earned, limit, empty, waiting), on the Home; balance: another amount to start with (a
      first-time player's, core/player.js) */
  start(scenario = "earned", balance) { const s = begin(scenario); if (balance != null) s.balance = balance; emit(); },

  /** Start a run at one of the flow's states (C1 ... D1, as in cashout-flow.json), still a live run: the player goes on from there. */
  show(id) {
    const x = STATE[id];
    if (!x || !x.web) return false;
    const s = begin(x.at.scenario);
    s.view = x.at.view === "home" ? null : x.at.view;
    emit();
    if (x.at.cashing) pay(s, SHOW_PAYOUT_MS);
    return true;
  },
  /** which of the flow's states the player is in now */
  stateId() { return S ? BY_KEY[key(S)] || null : null; },

  /** The Cash out button */
  open() { S.view = "sheet"; emit(); },
  /** Keep playing, Back to home, the dim behind the sheet. Not while the payout is on its way. */
  close() { const s = S; if (!s.view || s.cashing) return; s.view = null; emit(); },
  history() { const s = S; if (s.view === "sheet" && !s.cashing && sheetOf(s).history) { s.view = "history"; emit(); } },
  back() { const s = S; if (s.view === "history") { s.view = "sheet"; emit(); } },
  cashOut() { const s = S; if (s.view === "sheet" && !s.cashing && s.balance > 0) pay(s, FLOW.timers.payoutMs); },
  /** Done (or Back to home) on the success sheet: the Home, at $0.00 */
  done() { const s = S; if (s.view !== "success") return; s.view = null; emit(); toast(FLOW.toasts.cashedOut); },
  playGames() { toast(FLOW.toasts.games); },
  /** Cash that lands from elsewhere (a claim in the referral program): it adds to the balance the Cash out button shows, which is the
      app's one wallet. */
  credit(amount) { const s = S; s.balance = Math.round((s.balance + amount) * 100) / 100; emit(); },
};
