/* The onboarding, rebuilt on the real Home: a new player's first minutes. It is a small state machine; the screens (ui/onboarding-ui.js,
   the missions card on the Home) only draw what it says and call its actions. A run starts with onboarding.start(scenario) and ends with
   stop() (a player of a week has none). The scenarios are the prototype's: "first" (the whole thing), "progress" (the second task),
   "push" (the second task, reached by tapping a notification), "complete" (all three done). Everything that waits checks that its run is still the current one, so starting again cancels the old.

   step:    null | "terms" | "trust"            the two full screens before the Home
                 | "hint0" | "hint1" | "hint2"  three hints, tap anywhere to go on
                 | "first"                      claim the welcome bonus
                 | "second"                     start the second task (the hand keeps pointing after the dim has gone)
   popup:   null | "reward" | "congrats" | "boost"
   m[i]:    "claim" | "go" | "progress" | "claimed"      each of the three missions
   coins:   the balance; the Home counts up to it as the flying coins land (what the UI does is set with onboarding.hooks) */
import { toast } from "../ui/toast.js";
import { FLOW } from "./onboarding-flow.js";

/* The words, amounts and scenarios are not written here: they are in design-system/onboarding-flow.json, which the native app reads too, and
   tools/build.py copies into onboarding-flow.js. Change the flow there. This file is what happens, in what order. */
const nf = new Intl.NumberFormat("de-DE");   // the Home writes its balance with dots
export const money = (n) => nf.format(n);

/** a flow string with its emphasis: "Play **10 levels** in *Kitchen Ninja*" is [["Play "], ["10 levels", "strong"], [" in "], ["Kitchen Ninja", "em"]] */
export function rich(str) {
  return str.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/).filter(Boolean).map((t) =>
    t.startsWith("**") ? [t.slice(2, -2), "strong"] : t.startsWith("*") ? [t.slice(1, -1), "em"] : [t]);
}

export const MISSIONS = FLOW.missions.map((m) => ({ ...m, title: rich(m.title) }));
export const BONUS = FLOW.bonus.coins;
const BOOST_SECONDS = FLOW.boost.minutes * 60;

let S = null;                       // this run
let runs = 0;
const subs = new Set();
const emit = () => subs.forEach((f) => f());
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const alive = (s) => S === s;

// what only the screen can do: where something is (a rect in the page, or null) and flying coins from there to the balance
export const hooks = { rect: () => null, fly: () => Promise.resolve() };

function fresh(scenario) {
  const sc = FLOW.scenarios[scenario];
  if (!sc) throw new Error(`onboarding: no scenario "${scenario}" in onboarding-flow.json`);
  return {
    id: ++runs, scenario, coins: sc.coins, m: [...sc.missions],
    p: sc.missions.map(() => 0), step: null, dim: true, popup: null, ad: false, busy: false, push: false,
    bonus: false, boosted: false, left: BOOST_SECONDS, collapsed: false, timer: 0,
  };
}

function coach(s, step) { s.step = step; s.dim = true; s.collapsed = false; emit(); }
function uncoach(s) { s.step = null; emit(); }
function focusSecond(s) {
  coach(s, "second");
  setTimeout(() => { if (alive(s) && s.step === "second" && s.m[1] === "go") { s.dim = false; emit(); } }, 2600);   // the dim goes, the hand stays
}

async function flyCoins(s, from, n, add) {
  s.coins += add; emit();
  await hooks.fly(from, n);
}

async function claimRow(s, i, from) {
  s.busy = true; emit();
  await flyCoins(s, from, MISSIONS[i].fly, MISSIONS[i].coins);
  if (!alive(s)) return;
  s.m[i] = "claimed"; s.busy = false; emit();
  if (s.m.every((x) => x === "claimed")) { await sleep(700); if (alive(s)) showCongrats(s); }
}

function play(s, i) {
  const total = MISSIONS[i].total; let n = 0;
  const iv = setInterval(() => {
    if (!alive(s) || s.m[i] !== "progress") { clearInterval(iv); return; }
    n++; s.p[i] = n; emit();
    if (n >= total) {
      clearInterval(iv);
      setTimeout(() => { if (alive(s) && s.m[i] === "progress") { s.m[i] = "claim"; toast(FLOW.toasts.missionDone); emit(); } }, 450);
    }
  }, total > 1 ? 190 : 900);
}

function showCongrats(s) { s.step = null; s.popup = "congrats"; emit(); }
async function watchVideo(s) {   // a rewarded video stands in for the ad; the reward unlocks when it ends
  s.ad = true; emit(); await sleep(1900); s.ad = false; emit(); await sleep(250);
}

export const onboarding = {
  get state() { return S; },
  get on() { return !!S; },
  subscribe(f) { subs.add(f); return () => subs.delete(f); },

  start(scenario = "first") {
    onboarding.stop();
    const s = (S = fresh(scenario)), go = FLOW.scenarios[scenario].start;   // how it begins is in the flow: a full screen, a popup, the notification or the second task
    if (go.step === "terms") s.step = "terms";
    else if (go.popup === "congrats") sleep(go.delay).then(() => { if (alive(s)) showCongrats(s); });
    else if (go.push) sleep(go.delay).then(() => { if (alive(s)) { s.push = true; emit(); } });   // a player who left comes back by the notification
    else sleep(go.delay).then(() => { if (alive(s) && s.m[1] === "go") focusSecond(s); });
    emit();
  },
  stop() {
    if (S) clearInterval(S.timer);
    const had = !!S; S = null;
    if (had) emit();
  },

  // the two full screens, then the three hints
  acceptTerms() { if (S && S.step === "terms") { S.step = "trust"; emit(); } },
  async continueTrust() {
    const s = S; if (!s || s.step !== "trust") return;
    s.step = null; emit();
    await sleep(450);
    if (alive(s) && s.scenario === "first") coach(s, "hint0");
  },
  nextHint() {
    const s = S; if (!s) return;
    if (s.step === "hint0") coach(s, "hint1");
    else if (s.step === "hint1") coach(s, "hint2");
    else if (s.step === "hint2") coach(s, "first");
  },
  // a tap on the dim that has no next: the hint goes
  dismissCoach() { if (S && S.step) uncoach(S); },

  // the notification: tapping it lands on the next task
  async openPush() {
    const s = S; if (!s || !s.push) return;
    s.push = false; emit();
    await sleep(350);
    if (alive(s) && s.m[1] === "go") focusSecond(s);
  },

  // the missions
  async pressRow(i) {
    const s = S; if (!s || s.busy || s.popup || s.ad || s.step === "terms" || s.step === "trust") return;
    const st = s.m[i];
    if (st === "claim") {
      if (i === 0) { s.step = null; s.popup = "reward"; emit(); return; }
      uncoach(s);
      await claimRow(s, i, hooks.rect(`[data-fly="btn${i}"]`));
    } else if (st === "go") {
      uncoach(s); s.m[i] = "progress"; emit();
      toast(MISSIONS[i].toast);
      play(s, i);
    }
  },
  toggle() { if (S) { S.collapsed = !S.collapsed; if (S.step === "second") S.step = null; emit(); } },

  // the popups
  async rewardOk() {
    const s = S; if (!s || s.popup !== "reward" || s.busy) return;
    const from = hooks.rect('[data-fly="rewardPile"]');
    s.popup = null; emit();
    await claimRow(s, 0, from);
    await sleep(500);
    if (alive(s) && s.m[1] === "go" && s.scenario === "first") focusSecond(s);
  },
  async finish(mult) {
    const s = S; if (!s || s.busy || s.popup !== "congrats") return;
    s.busy = true; emit();
    if (mult === 2) await watchVideo(s);
    if (!alive(s)) return;
    const from = hooks.rect('[data-fly="congratsPile"]');
    s.popup = null; emit();
    await flyCoins(s, from, mult === 2 ? FLOW.bonus.fly.double : FLOW.bonus.fly.single, BONUS * mult);
    if (!alive(s)) return;
    s.busy = false; s.bonus = true; s.collapsed = true; emit();
    await sleep(500);
    if (alive(s)) { s.popup = "boost"; emit(); }
  },
  async boost(taken) {
    const s = S; if (!s || s.busy || s.popup !== "boost") return;
    s.busy = true; emit();
    if (taken) await watchVideo(s);
    if (!alive(s)) return;
    s.busy = false; s.popup = null;
    if (taken) {
      s.boosted = true; s.left = BOOST_SECONDS; toast(FLOW.toasts.boostOn);
      clearInterval(s.timer);
      s.timer = setInterval(() => {
        if (!alive(s)) { clearInterval(s.timer); return; }
        s.left = Math.max(0, s.left - 1);
        if (!s.left) { clearInterval(s.timer); s.boosted = false; toast(FLOW.toasts.boostOff); }
        emit();
      }, 1000);
    } else toast(FLOW.toasts.allDone);
    emit();
  },
};
