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
   popup:   null | "reward"                                 the welcome reward
   wait:    null | "store" | "ad"                           over the dim: the game opening in the App Store, a rewarded video playing
   compact: the boost card folded into one line (the Home scrolled down; back at the top it opens)
   no video ready (the debug switch noAd, or offline): every button with the video icon loses it and claims at once; the 2x offer cannot be
            taken, a line says why where its button was, and the card stays, so a player who reconnects can still take it
   coins:   the balance; the Home counts up to it as the flying coins land (what the UI does is set with onboarding.hooks) */
import { FLOW } from "./onboarding-flow.js";
import { createStore } from "./store.js";

/* The words, amounts and scenarios are not written here: they are in design-system/onboarding-flow.json, which the native app reads too, and
   tools/build.py copies into onboarding-flow.js. Change the flow there. This file is what happens, in what order. */
/** a flow string with its emphasis: "Play **10 levels** in *Kitchen Ninja*" is [["Play "], ["10 levels", "strong"], [" in "], ["Kitchen Ninja", "em"]] */
export function rich(str) {
  return str.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/).filter(Boolean).map((t) =>
    t.startsWith("**") ? [t.slice(2, -2), "strong"] : t.startsWith("*") ? [t.slice(1, -1), "em"] : [t]);
}

export const MISSIONS = FLOW.missions;
const BOOST_SECONDS = FLOW.boost.minutes * 60;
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

// what only the screen can do: where something is (a rect in the page, or null) and flying coins from there to the balance
export const hooks = { rect: () => null, fly: () => Promise.resolve() };

function fresh(scenario) {
  return {
    id: ++runs, scenario, coins: BASE, card: "tasks", t: 0, m: MISSIONS.map(() => "go"), step: null, dots: 0,
    popup: null, wait: null, busy: false, flying: false, compact: false, left: BOOST_SECONDS, timer: 0,
  };
}

const T = { dot: 650, claimed: 1300, next: 800, store: 2200, video: 1900 };

async function flyCoins(s, from, n, add) {
  s.coins += add; s.flying = true; emit();
  await hooks.fly(from, n);
  if (alive(s)) { s.flying = false; emit(); }
}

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
  arrive(s, i + 1);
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

async function claimTask(s, i) {
  s.busy = true; emit();
  await video(s); if (!alive(s)) return;
  await flyCoins(s, hooks.rect(`[data-fly="task${i}"]`), MISSIONS[i].fly, MISSIONS[i].coins);
  if (alive(s)) claimed(s, i);
}

async function claimReward(s) {
  s.busy = true; emit();
  await video(s); if (!alive(s)) return;
  const from = hooks.rect('[data-fly="reward"]');
  s.popup = null; emit();
  await flyCoins(s, from, MISSIONS[0].fly, MISSIONS[0].coins);
  if (alive(s)) claimed(s, 0);
}

function startBoost(s) {
  s.card = "on"; s.left = BOOST_SECONDS; s.compact = false;
  clearInterval(s.timer);
  s.timer = setInterval(() => {
    if (!alive(s)) { clearInterval(s.timer); return; }
    s.left = Math.max(0, s.left - 1);
    if (!s.left) { clearInterval(s.timer); s.card = null; }   // the boost is over: the card goes
    emit();
  }, 1000);
  emit();
}

// a run that starts at one of the flow's states
function open(x, scenario) {
  const at = x.at, s = fresh(scenario);
  onboarding.stop();
  s.card = at.card || "tasks";
  s.t = at.card ? MISSIONS.length : at.task || 0;
  s.m = MISSIONS.map((_, i) => (i < s.t ? "claimed" : i === s.t ? at.status || "go" : "go"));
  s.coins = BASE + MISSIONS.reduce((n, m, i) => n + (s.m[i] === "claimed" ? m.coins : 0), 0) + (at.card === "offer" || at.card === "on" ? FLOW.complete.coins : 0);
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
  return true;
}

// where the player is, as the build's key for a state (onboarding_key in tools/build.py works it out the same way); null while coins fly
// anywhere but the tasks card
function key(s) {
  if (s.step === "intro") return "intro";
  if (s.wait) return "wait:" + s.wait + (s.card !== "tasks" ? ":" + s.card : "");   // a wait over another card (the video of the bonus or the 2x offer) names it
  if (s.popup) return "popup:" + s.popup;
  if (s.flying) return s.card === "tasks" ? "play:" + (MISSIONS[s.t].game ? "claim" : "reward") : null;   // the welcome bonus, or a game's coins
  if (s.card !== "tasks") return s.card + (s.compact ? ":compact" : "");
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

  /** Start the run at one of the flow's states (I1 ... A2, as in onboarding-flow.json), still a live run: the player goes on from there.
      A state with no video ready (A1, A2) turns the debug switch on, and its twins with a video (T4, D3) turn it off. */
  show(id) {
    const x = STATE[id];
    if (!x || !x.web) return false;
    if (x.at.noAd || BY_KEY[x.key + ":noad"]) noAd = !!x.at.noAd;
    return open(x, "first");
  },
  /** which of the flow's states the player is in now (null between two): with no video ready, its twin for that (A1, A2) where it has one */
  stateId() {
    const k = S && key(S);
    return (k && ((!videoReady() && BY_KEY[k + ":noad"]) || BY_KEY[k])) || null;
  },

  start(scenario = "first") {
    const sc = FLOW.scenarios[scenario];
    if (!sc) throw new Error(`onboarding: no scenario "${scenario}" in onboarding-flow.json`);
    open(STATE[sc.at], scenario);
  },
  stop() {
    if (S) clearInterval(S.timer);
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

  // Mission complete: the bonus (a video first), then the 2x coins offer
  async claimComplete() {
    const s = S; if (!s || s.busy || s.card !== "complete") return;
    s.busy = true; emit();
    await video(s); if (!alive(s)) return;
    await flyCoins(s, hooks.rect('[data-fly="complete"]'), FLOW.complete.fly, FLOW.complete.coins);
    if (!alive(s)) return;
    s.busy = false; s.card = "offer"; emit();
  },
  // the 2x coins: only for a video
  async takeBoost() {
    const s = S; if (!s || s.busy || s.card !== "offer" || !videoReady()) return;
    s.busy = true; emit();
    await video(s); if (!alive(s)) return;
    s.busy = false; startBoost(s);
  },
  // the boost card folds when the Home is scrolled down and opens again at the top
  setCompact(on) { if (S && S.card === "on" && S.compact !== !!on) { S.compact = !!on; emit(); } },
};
