/* The first cash out, for the player of the cash onboarding ("First-time player, cash", core/player.js): the product brief "Min cashout
   progress bar". A new player earns real cash from the first minute and sees a bar on the Home filling up to the first cash out, $10.
   It is a small state machine; the screens (screens/first-cash-ui.js: the bar under the top strip, the Turn on alerts card, the
   notifications popup and the phone's own ask, Attention!, and the popup when the first cash out is ready) only draw what it says and
   call its actions. The onboarding pays its rewards in cash in this version (core/onboarding.js, a run with cash on); the balance is the
   one wallet's (core/cashout.js), which this run gives the first cash out's minimum, so the Cash out sheet stays locked under it.

   on:      the player is this one                    paid:   the first cash out has been made: the bar, the card and the popup are gone
   notif:   the phone's notifications: "ask" (never asked), "off" (said no, or closed the ask), "on"
   asked:   the ask has come once (the onboarding's, after the coach on the bar): from then the Turn on alerts card is on the Home while
            notif is not "on"
   popup:   null | "notify" (Earn More With Notifications) | "system" (the phone's Allow / Don't allow) | "attention" (off: the phone will not
            ask again, so the way is its settings) | "congrats" (the first cash out is ready)
   wait:    null | "settings" (the phone's settings opening)
   ready:   the balance has reached the goal: the bar says Ready! and Cash out; the popup comes once, then at every app open until the
            first cash out (appOpen) */
import { FLOW } from "./onboarding-flow.js";
import { cashout } from "./cashout.js";
import { onboarding, hooks as obHooks } from "./onboarding.js";
import { remaining, shift } from "./clock.js";
import { createStore } from "./store.js";
import { toast } from "../ui/toast.js";

export const CASH = FLOW.cash;
export const GOAL = CASH.goal;
const RATE = CASH.convert.cash / CASH.convert.coins;   // dollars for a coin (the prototype's 17,500 coins for $0.65)
const T = { system: 350, landed: 250, settings: 1400, congrats: 600 };

let S = null, runs = 0;
const store = createStore(), emit = store.emit;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const alive = (s) => S === s;
const round = (n) => Math.round(n * 100) / 100;

// what only the screen can do: where something is (a rect in the page, or null) and flying bills from there to the bar
export const hooks = { rect: () => null, fly: () => Promise.resolve() };

const balance = () => cashout.state.balance;
const isReady = (s) => !!s && !s.paid && balance() >= GOAL;

/** dollars to the goal, never under 0 */
export const toGo = () => Math.max(0, round(GOAL - balance()));
/** how far the bar is, 0 to 1 */
export const progressOf = () => Math.min(1, balance() / GOAL);

// cash lands: the bills fly from where it was won to the bar, then the wallet has it (the Cash out button and the bar move with it)
async function land(s, from, amount, n = CASH.fly) {
  await hooks.fly(from, n);
  if (!alive(s)) return false;
  cashout.credit(amount);
  return true;
}

/* The ask for notifications: Earn More With Notifications (+$0.50). Turn on: the phone asks (Allow: the cash lands, from the popup; Don't
   allow: no cash, and from then the card stays on the Home), or once the phone has been told no it will not ask again, so Attention!
   sends the player to its settings (they come back with notifications on). The X: no cash. It is answered with true when the cash has
   landed. The onboarding asks once (after the coach on the bar) and goes on to Task 2 whatever the answer; the card asks again. */
function ask(s, from) {
  if (s.answer) return s.answer.promise;
  let resolve;
  const promise = new Promise((r) => (resolve = r));
  s.answer = { resolve, promise, from };
  s.asked = true; s.popup = "notify"; s.busy = false; emit();
  return promise;
}
function settle(s, yes) {
  const a = s.answer; if (!a) return;
  s.answer = null; s.popup = null; s.wait = null; s.busy = false; emit();
  a.resolve(yes);
}
// notifications on: the cash flies from the card when the card asked, otherwise from where the yes was said (from)
async function grant(s, from) {
  s.notif = "on"; s.busy = true; emit();
  await sleep(T.landed); if (!alive(s)) return;
  if (s.answer && s.answer.from === "card") from = hooks.rect('[data-fc="alerts"]') || from;
  s.popup = null; s.wait = null; emit();
  if (!(await land(s, from, CASH.alerts.amount))) return;
  settle(s, true);
}

// the first cash out is ready: its popup, when nothing else is up (the onboarding's popups and coach, this run's own)
async function congrats(s) {
  if (s.popup === "congrats" || s.waiting) return;
  s.waiting = true;
  await sleep(T.congrats);
  while (alive(s) && (s.popup || s.wait || busyOnboarding())) await sleep(300);
  s.waiting = false;
  if (!alive(s) || !isReady(s)) return;
  s.popup = "congrats"; s.seen = true; emit();
}
const busyOnboarding = () => { const o = onboarding.state; return !!o && (!!o.popup || !!o.wait || !!o.step || o.flying || o.busy); };

// the wallet moved: reaching the goal brings the popup (once; appOpen brings it again), and the first payout ends the run
function watch() {
  const s = S; if (!s || s.paid) return;
  const c = cashout.state;
  if (c.view === "success") { s.paid = true; s.popup = null; emit(); return; }
  if (isReady(s) && !s.seen) congrats(s);
  emit();
}
cashout.subscribe(watch);

/* The Home's coins turn into cash when "Converts to cash in" runs out (core/clock.js, "convert"): the coins go to 0 and the cash flies from
   the time to the bar, and a line says so. Once a turn of the clock. */
let lastTurn = -1;
setInterval(() => {
  const s = S; if (!s || s.paid || document.hidden) return;
  if (remaining("convert") === 0) { const turn = Math.floor(Date.now() / 1000); if (turn - lastTurn > 2) { lastTurn = turn; convert(s); } }
}, 500);
async function convert(s) {
  const n = onboarding.convertCoins();
  if (!n) return;
  const cash = round(n * RATE), was = balance();
  if (!(await land(s, hooks.rect('[data-coach="convert"]'), cash))) return;
  const fill = (str) => str.replace("{converted}", n.toLocaleString("en-US")).replace("{cash}", money(cash)).replace("{left}", money(toGo()));
  toast(fill(was + cash >= GOAL ? CASH.convert.ready : CASH.convert.toast));
}
const money = (n) => "$" + n.toFixed(2);

function fresh(sc) {
  return { id: ++runs, scenario: sc, notif: "ask", asked: false, paid: false, popup: null, wait: null, busy: false, answer: null, seen: false, waiting: false };
}

export const firstCash = {
  get state() { return S; },
  get on() { return !!S; },
  /** the bar is on the Home: this player, before the first cash out */
  get bar() { return !!S && !S.paid; },
  get ready() { return isReady(S); },
  subscribe: store.subscribe,
  get version() { return store.version; },

  /** Be this player from one of the flow's points on the bar (FLOW.cash.scenarios: start, few, almost, ready, after): the onboarding at
      its scenario with its rewards in cash, the wallet at the balance with the $10 minimum (none after the first cash out), the
      notifications as said. core/player.js's become("cash") calls it. */
  start(scenario = "start") {
    const sc = CASH.scenarios[scenario];
    if (!sc) throw new Error(`first cash out: no scenario "${scenario}" in onboarding-flow.json (cash.scenarios)`);
    const s = fresh(scenario);
    S = s;
    onboarding.start(sc.at, { cash: true, coins: sc.coins });
    s.notif = sc.notif; s.asked = sc.at !== "first"; s.paid = sc.paid;
    cashout.start("earned", sc.balance, sc.paid ? 0 : GOAL);
    if (isReady(s)) congrats(s);
    emit();
  },
  stop() { const had = !!S; if (S && S.answer) S.answer.resolve(false); S = null; if (had) emit(); },
  /** no states of its own in the flow file: the embed's show() starts a scenario by its id */
  show(id) { if (!CASH.scenarios[id]) return false; this.start(id); return true; },
  stateId() { return S ? S.scenario : null; },

  // the ask: the onboarding's (after the coach on the bar) and the Turn on alerts card's
  ask(from = "card") { const s = S; if (!s || s.paid || s.notif === "on" || s.popup) return Promise.resolve(false); return ask(s, from); },
  /** Turn on & Get $0.50: the phone asks, or Attention! when it was told no before */
  turnOn() {
    const s = S; if (!s || s.popup !== "notify" || s.busy) return;
    if (s.notif === "off") { s.popup = "attention"; emit(); return; }
    s.busy = true; s.popup = null; emit();
    sleep(T.system).then(() => { if (alive(s) && s.answer) { s.popup = "system"; s.busy = false; emit(); } });
  },
  /** the phone's ask: Allow (the cash lands) or Don't allow (no cash; the card stays) */
  allow() { const s = S; if (s && s.popup === "system" && !s.busy) grant(s, hooks.rect('[data-fc="system"]')); },
  deny() { const s = S; if (s && s.popup === "system") { s.notif = "off"; settle(s, false); } },
  /** Attention!'s Open Settings: the phone's settings open, the player turns notifications on and comes back, and the cash lands */
  async openSettings() {
    const s = S; if (!s || s.popup !== "attention" || s.busy) return;
    const from = hooks.rect('[data-fc="attention"]');
    s.busy = true; s.popup = null; s.wait = "settings"; emit();
    await sleep(T.settings); if (!alive(s)) return;
    grant(s, from);
  },
  /** the X on the ask or on Attention!: no cash */
  close() { const s = S; if (s && (s.popup === "notify" || s.popup === "attention") && !s.busy) settle(s, false); },

  /** the first cash out is ready: Cash Out Now! opens the Cash out sheet, Tap to continue the Home */
  cashOutNow() { const s = S; if (!s || s.popup !== "congrats") return; s.popup = null; emit(); cashout.open(); },
  dismiss() { const s = S; if (s && s.popup === "congrats") { s.popup = null; emit(); } },
  /** the app opens again (it comes back to the front, or the debug menu says so): the popup again while the first cash out waits */
  appOpen() { const s = S; if (isReady(s) && !s.popup && !cashout.state.view) { s.seen = true; congrats(s); } },

  /** the debug menu's: the notifications as they would be (ask, off, on), and coins that convert in 3 seconds */
  setNotif(n) { const s = S; if (!s || s.popup) return; s.notif = n; s.asked = s.asked || n !== "ask"; emit(); },
  convertSoon(coins = CASH.convert.coins) {
    if (!S || S.paid) return;
    onboarding.topUpCoins(coins);
    shift("convert", remaining("convert") - 3);
  },
};

// the onboarding asks through this run (it does not know it): after the coach on the bar, the ask; whatever the answer, Task 2
obHooks.alerts = () => firstCash.ask("onboarding");

// the app coming back to the front is an app open
document.addEventListener("visibilitychange", () => { if (!document.hidden) firstCash.appOpen(); });
