/* The onboarding on the real Home: a new player's first minutes. It is a small state machine; the screens (screens/onboarding-ui.js: the
   tasks card on the Home, and the dim, the coach lines, the welcome reward and the waits over it) only draw what it says and call its
   actions. A run starts with onboarding.start(scenario) and ends with stop() (a player of a week has none). The scenarios start at one of
   the flow's states (design-system/onboarding-flow.json: First launch, Second task, Mission complete, 2x coins offer). Everything that waits
   checks that its run is still the current one, so starting again cancels the old.

   card:    "tasks" | "complete" | "offer" | "on" | null    what the card on the Home is: the three tasks one at a time, Mission complete,
                                                            the 2x coins offer, the boost on (its clock running); null once the boost is over
   t, m[i]: the task on the card, and where each is: "next" (it has just come in: its button names it, Task 2), "go" (GO!), "claim" (played:
            Claim!, with a video), "claimed" (the green Claimed! before the next comes in)
   step:    null | "intro" (the dim and the card big, its dots filling 1, 2, 3: dots) | "coach" (the dim, a line, the hand on the button)
            | "bar" (the cash version's: the dim with the first cash out's bar lit, a line and the hand)
   popup:   null | "reward" | "double" | "time"             the welcome reward; after a claim's video, when another is ready, the offer to
                                                            double it: Double Coins (offer: the coins on offer) or Double Time (the 2x
                                                            boost; count: the seconds its countdown has left)
   wait:    null | "store" | "ad"                           over the dim: the game opening in the App Store, a rewarded video playing
   cash:    the cash version (the player "First-time player, cash", core/first-cash.js): the welcome reward, the three tasks and Mission
            complete pay cash (FLOW.cash), which flies to the first cash out's bar and lands in the wallet (core/cashout.js), and no double
            offer comes; after the welcome reward the coach points at the bar (step "bar": a tap anywhere goes on), then the notifications
            are asked for (hooks.alerts), then Task 2. The 2x coins is as it is: coins still turn into cash
   compact: the boost card folded into one line (the Home scrolled down; back at the top it opens): the boost on, or the offer with no video
   no video ready (the debug switch noAd, or offline): every button with the video icon loses it and claims at once; no double offer; the 2x
            offer cannot be taken, a line says why where its button was, and the card stays, so a player who reconnects can still take it
   coins:   the balance; the Home counts up to it as the flying coins land (what the UI does is set with onboarding.hooks) */
import { FLOW } from "./onboarding-flow.js";
import { cashout } from "./cashout.js";
import { createStore } from "./store.js";

/* The words, amounts and scenarios are not written here: they are in design-system/onboarding-flow.json, which
   tools/build.py copies into onboarding-flow.js. Change the flow there. This file is what happens, in what order. */
/** a flow string with its emphasis: "Play **10 levels** in *Kitchen Ninja*" is [["Play "], ["10 levels", "strong"], [" in "], ["Kitchen Ninja", "em"]] */
export function rich(str) {
  return str.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/).filter(Boolean).map((t) =>
    t.startsWith("**") ? [t.slice(2, -2), "strong"] : t.startsWith("*") ? [t.slice(1, -1), "em"] : [t]);
}

export const MISSIONS = FLOW.missions;
const BOOST_SECONDS = FLOW.boost.minutes * 60;
const OFFER_SECONDS = FLOW.double.time.seconds;   // Double Time's countdown
const STATE = Object.fromEntries(FLOW.states.map((x) => [x.id, x]));
const BY_KEY = Object.fromEntries(FLOW.states.map((x) => [x.key, x.id]));   // the build gave every state a key of its own (onboarding_key)
const BASE = FLOW.scenarios.first.coins;   // the balance a first launch starts from; a state's is this plus what has been claimed by then

let S = null;                       // this run
let runs = 0;
const store = createStore(), emit = store.emit;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const alive = (s) => S === s;

// is a rewarded video ready? Not when the debug switch says the ad network has none, nor offline. Coming back online redraws the card.
let noAd = false;
const videoReady = () => !noAd && navigator.onLine !== false;
addEventListener("online", emit);
addEventListener("offline", emit);

// what only the screen can do: where something is (a rect in the page, or null) and flying coins from there to the balance; in the cash
// version, flying bills to the first cash out's bar (flyCash), and the ask for notifications (alerts: core/first-cash.js answers it, once
// the player has answered)
export const hooks = { rect: () => null, fly: () => Promise.resolve(), flyCash: () => Promise.resolve(), alerts: () => Promise.resolve(false) };
const CASH = FLOW.cash;

function fresh(scenario, cash = false) {
  return {
    id: ++runs, scenario, cash, coins: BASE, card: "tasks", t: 0, m: MISSIONS.map(() => "go"), step: null, dots: 0,
    popup: null, wait: null, busy: false, flying: false, compact: false, left: BOOST_SECONDS, timer: 0,
    offer: 0, count: 0, tick: 0, answer: null, next: null,
  };
}

const T = { dot: 650, claimed: 1300, next: 800, store: 2200, video: 1900 };

async function flyCoins(s, from, n, add) {
  s.coins += add; s.flying = true; emit();
  await hooks.fly(from, n);
  if (alive(s)) { s.flying = false; emit(); }
}
// the cash version's: the bills fly to the bar, and the wallet has the cash once they have landed
async function flyCash(s, from, amount) {
  s.flying = true; emit();
  await hooks.flyCash(from, CASH.fly);
  if (!alive(s)) return;
  cashout.credit(amount); s.flying = false; emit();
}
/** what a task pays: its coins, or in the cash version its dollars */
export const payOf = (s, i) => (s && s.cash ? (i == null ? CASH.complete : CASH.missions[i]) : i == null ? FLOW.complete.coins : MISSIONS[i].coins);

// a rewarded video stands in for the ad; the reward unlocks when it ends. No video ready: nothing to watch, the reward comes at once
async function video(s) {
  if (!videoReady()) return;
  s.wait = "ad"; emit(); await sleep(T.video);
  if (alive(s)) { s.wait = null; emit(); } await sleep(250);
}

// 1, 2, 3: the dots fill one by one, then the first task
async function countdown(s) {
  for (let k = s.dots + 1; k <= MISSIONS.length; k++) { await sleep(T.dot); if (!alive(s)) return; s.dots = k; emit(); }
  await sleep(T.dot);
  if (alive(s)) { s.step = "coach"; s.t = 0; emit(); }
}

// a task is claimed: Claimed! (its dot fills with it), then the next comes in naming itself (Task 2), then GO! (the coach for the second)
async function claimed(s, i) {
  s.busy = true; s.m[i] = "claimed"; emit();
  await sleep(T.claimed); if (!alive(s)) return;
  if (i + 1 >= MISSIONS.length) { s.card = "complete"; s.busy = false; emit(); return; }
  if (s.cash && i === 0 && !(await barCoach(s))) return;
  arrive(s, i + 1);
}
// the cash version, after the welcome reward: the coach on the bar (a tap anywhere goes on), then the ask for notifications, answered or not
async function barCoach(s) {
  s.step = "bar"; s.busy = false; emit();
  await new Promise((r) => (s.next = r));
  if (!alive(s)) return false;
  s.step = null; s.busy = true; emit();
  await sleep(250); if (!alive(s)) return false;
  await hooks.alerts();
  return alive(s);
}
async function arrive(s, i) {
  s.busy = true; s.t = i; s.m[i] = "next"; emit();
  await sleep(T.next); if (!alive(s)) return;
  s.m[i] = "go"; s.busy = false;
  if (MISSIONS[i].coach) s.step = "coach";
  emit();
}

// GO! on a game: it opens in the App Store, the player installs it and plays a level; back on the Home the task is done
async function play(s, i) {
  s.busy = true; s.wait = "store"; emit();
  await sleep(T.store); if (!alive(s)) return;
  s.wait = null; s.m[i] = "claim"; s.busy = false; emit();
}

/* After a claim's video, when another video is ready: the offer to double it (popup "double": Double Coins, n the coins on offer; "time":
   Double Time, for the 2x boost, with its countdown). It waits for the player and says yes (GET DOUBLE / GET NOW!, once that video has
   played) or no (Claim, the X, or Double Time's countdown running out): the reward as it was. */
function ask(s, popup, n = 0) {
  return new Promise((resolve) => {
    s.popup = popup; s.offer = n; s.busy = false; s.answer = resolve;
    if (popup === "time") {
      s.count = OFFER_SECONDS; clearInterval(s.tick);
      s.tick = setInterval(() => {
        if (!alive(s) || !s.answer) { clearInterval(s.tick); return; }
        s.count = Math.max(0, s.count - 1); emit();
        if (!s.count) answer(s, false);
      }, 1000);
    }
    emit();
  });
}
async function answer(s, take) {
  const done = s.answer; if (!done || s.busy) return;
  s.answer = null; clearInterval(s.tick); s.busy = true;
  s.popup = null; emit();
  if (take) { await video(s); if (!alive(s)) return; }
  s.offer = 0; done(take);
}
// with the video a claim has just played (ad: one was ready for it), is there another for the offer?
const another = (ad) => ad && videoReady();

// a task's Claim!: its video, the double offer when the task has one (Task 2: "double" in the flow) and another video is ready, the coins
async function claimTask(s, i, asked) {
  s.busy = true; emit();
  const m = MISSIONS[i];
  if (!asked) { const ad = videoReady(); await video(s); if (!alive(s)) return; asked = m.double && !s.cash && another(ad); }
  const x = asked && (await ask(s, "double", m.coins)) ? 2 : 1; if (!alive(s)) return;
  if (s.cash) await flyCash(s, hooks.rect(`[data-fly="task${i}"]`), CASH.missions[i]);
  else await flyCoins(s, hooks.rect(`[data-fly="task${i}"]`), Math.round(m.fly * (x > 1 ? 1.5 : 1)), m.coins * x);
  if (alive(s)) claimed(s, i);
}

// Mission complete's Claim!: its video, the double offer when another video is ready, the coins, then the 2x coins offer
async function bonus(s, asked) {
  s.busy = true; emit();
  const C = FLOW.complete;
  if (!asked) { const ad = videoReady(); await video(s); if (!alive(s)) return; asked = !s.cash && another(ad); }
  const x = asked && (await ask(s, "double", C.coins)) ? 2 : 1; if (!alive(s)) return;
  if (s.cash) await flyCash(s, hooks.rect('[data-fly="complete"]'), CASH.complete);
  else await flyCoins(s, hooks.rect('[data-fly="complete"]'), Math.round(C.fly * (x > 1 ? 1.5 : 1)), C.coins * x);
  if (!alive(s)) return;
  s.busy = false; s.card = "offer"; emit();
}

// the 2x offer's Claim!: its video, Double Time when another video is ready (yes: the boost runs twice as long), then the boost
async function boost(s, asked) {
  s.busy = true; emit();
  if (!asked) { await video(s); if (!alive(s)) return; asked = another(true); }
  const x = asked && (await ask(s, "time")) ? 2 : 1; if (!alive(s)) return;
  s.busy = false; startBoost(s, BOOST_SECONDS * x);
}

async function claimReward(s) {
  s.busy = true; emit();
  await video(s); if (!alive(s)) return;
  const from = hooks.rect('[data-fly="reward"]');
  s.popup = null; emit();
  if (s.cash) await flyCash(s, from, CASH.missions[0]);
  else await flyCoins(s, from, MISSIONS[0].fly, MISSIONS[0].coins);
  if (alive(s)) claimed(s, 0);
}

function startBoost(s, seconds = BOOST_SECONDS) {
  s.card = "on"; s.left = seconds; s.compact = false;
  clearInterval(s.timer);
  s.timer = setInterval(() => {
    if (!alive(s)) { clearInterval(s.timer); return; }
    s.left = Math.max(0, s.left - 1);
    if (!s.left) { clearInterval(s.timer); s.card = null; }   // the boost is over: the card goes
    emit();
  }, 1000);
  emit();
}

// a run that starts at one of the flow's states; cash: the cash version, its coins the balance it starts with (none: the flow's)
function open(x, scenario, { cash = false, coins } = {}) {
  const at = x.at, s = fresh(scenario, cash);
  onboarding.stop();
  s.card = at.card || "tasks";
  s.t = at.card ? MISSIONS.length : at.task || 0;
  s.m = MISSIONS.map((_, i) => (i < s.t ? "claimed" : i === s.t ? at.status || "go" : "go"));
  s.coins = cash ? coins ?? CASH.coins : BASE + MISSIONS.reduce((n, m, i) => n + (s.m[i] === "claimed" ? m.coins : 0), 0) + (at.card === "offer" || at.card === "on" ? FLOW.complete.coins : 0);
  s.step = at.step || null; s.popup = at.popup || null; s.compact = !!at.compact;
  if (s.step === "intro") s.dots = 0;
  S = s;
  if (at.card === "on") { startBoost(s); s.compact = !!at.compact; }
  emit();
  // the states that are a moment of motion play it, and go on from there as a live run would
  if (s.step === "intro") countdown(s);
  else if (at.status === "claimed") claimed(s, s.t);
  else if (at.status === "next") arrive(s, s.t);
  else if (at.wait === "store") play(s, s.t);
  // the video of Mission complete's bonus, or of the 2x offer
  else if (at.wait === "ad" && at.card) sleep(400).then(() => { if (alive(s)) (at.card === "offer" ? onboarding.takeBoost() : onboarding.claimComplete()); });
  else if (at.wait === "ad" || at.play === "claim") sleep(400).then(() => { if (alive(s)) claimTask(s, s.t); });
  else if (at.play === "reward") { s.popup = "reward"; emit(); sleep(400).then(() => { if (alive(s)) claimReward(s); }); }
  // the double offers: after Task 2's video, Mission complete's or the 2x offer's
  else if (at.popup === "double") (at.card === "complete" ? bonus(s, true) : claimTask(s, s.t, true));
  else if (at.popup === "time") boost(s, true);
  return true;
}

// is the boost card folded into one line? Only the boost on and the offer with no video fold (A3); the offer with a video stays open
// (BoostCard draws it so too)
const folded = (s) => s.compact && (s.card === "on" || (s.card === "offer" && !videoReady()));

// where the player is, as the build's key for a state (onboarding_key in tools/build.py works it out the same way); null while coins fly
// anywhere but the tasks card
function key(s) {
  if (s.step === "intro") return "intro";
  if (s.step === "bar") return "bar";   // the cash version's: no state of the flow file
  if (s.wait) return "wait:" + s.wait + (s.card !== "tasks" ? ":" + s.card : "");   // a wait over another card (the video of the bonus or the 2x offer) names it
  if (s.popup) return "popup:" + s.popup + (s.card !== "tasks" ? ":" + s.card : "");   // the double offer of the bonus or the boost names the card
  if (s.flying) return s.card === "tasks" ? "play:" + (MISSIONS[s.t].game ? "claim" : "reward") : null;   // the welcome bonus, or a game's coins
  if (s.card !== "tasks") return s.card + (folded(s) ? ":compact" : "");
  return (s.step || "task") + ":" + s.t + ":" + s.m[s.t];
}

export const onboarding = {
  get state() { return S; },
  get on() { return !!S; },
  subscribe: store.subscribe,
  get version() { return store.version; },
  get noAd() { return noAd; },
  setNoAd(on) { noAd = !!on; emit(); },
  get videoReady() { return videoReady(); },

  /** Start the run at one of the flow's states (I1 ... A3, as in onboarding-flow.json), still a live run: the player goes on from there.
      A state with no video ready (A1, A2, A3) turns the debug switch on, and its twins with a video (T4, D4) and the double offers (which
      only come with a video) turn it off. */
  show(id) {
    const x = STATE[id];
    if (!x || !x.web) return false;
    if (x.at.noAd || BY_KEY[x.key + ":noad"] || x.at.popup === "double" || x.at.popup === "time") noAd = !!x.at.noAd;
    return open(x, "first");
  },
  /** which of the flow's states the player is in now (null between two): with no video ready, its twin for that (A1, A2, A3) where it has one */
  stateId() {
    const k = S && key(S);
    return (k && ((!videoReady() && BY_KEY[k + ":noad"]) || BY_KEY[k])) || null;
  },

  /** opts: { cash, coins }, the cash version (core/first-cash.js starts it) and the coins it starts with */
  start(scenario = "first", opts) {
    const sc = FLOW.scenarios[scenario];
    if (!sc) throw new Error(`onboarding: no scenario "${scenario}" in onboarding-flow.json`);
    open(STATE[sc.at], scenario, opts);
  },
  stop() {
    if (S) { clearInterval(S.timer); clearInterval(S.tick); }
    const had = !!S; S = null;
    if (had) emit();
  },

  // the task on the card: GO! (the welcome bonus opens its reward, a game opens in the App Store), Claim! (a video, then the coins)
  pressTask() {
    const s = S; if (!s || s.busy || s.popup || s.wait || s.step === "intro" || s.card !== "tasks") return;
    const i = s.t, st = s.m[i];
    if (st === "go") {
      s.step = null;
      if (i === 0) { s.popup = "reward"; emit(); return; }
      play(s, i);
    } else if (st === "claim") { s.step = null; claimTask(s, i); }
  },
  rewardOk() { const s = S; if (s && s.popup === "reward" && !s.busy) claimReward(s); },
  // the cash version's coach on the bar: a tap anywhere goes on
  barNext() { const s = S; if (s && s.step === "bar" && s.next) { const go = s.next; s.next = null; go(); } },
  // the Home's coins turn into cash (core/first-cash.js): they go to 0, and how many there were is said; topUp: at least n coins (the
  // debug menu's coins to convert)
  convertCoins() { const s = S; if (!s || !s.coins) return 0; const n = s.coins; s.coins = 0; emit(); return n; },
  topUpCoins(n) { const s = S; if (s && s.coins < n) { s.coins = n; emit(); } },

  // Mission complete: the bonus (a video first, maybe the double offer), then the 2x coins offer
  claimComplete() { const s = S; if (s && !s.busy && s.card === "complete") bonus(s); },
  // the 2x coins: only for a video (then maybe Double Time)
  takeBoost() { const s = S; if (s && !s.busy && s.card === "offer" && videoReady()) boost(s); },
  // the double offer: GET DOUBLE / GET NOW! (a video, then twice the coins or the time), or Claim and the X (the reward as it was)
  takeDouble() { const s = S; if (s && s.answer && videoReady()) answer(s, true); },
  keep() { const s = S; if (s && s.answer) answer(s, false); },
  // the boost card folds when the Home is scrolled down and opens again at the top (the boost on, or the offer with no video)
  setCompact(on) { if (S && (S.card === "on" || S.card === "offer") && S.compact !== !!on) { S.compact = !!on; emit(); } },
};
