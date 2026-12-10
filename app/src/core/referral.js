/* The referral program, built natively, on the real Home, for a player
   of a week (a first-time player has none of it, see core/player.js). It is a small state machine, as core/onboarding.js is: the screens
   (screens/referral-ui.js, the invite banner on the Home) only draw what it says and call its actions. A run starts with referral.start(scenario)
   and ends with stop(). Everything that waits checks that its run is still the current one, so starting again cancels the old.

   The program: you invite friends with a code. Each friend is 7 milestones. Two of them pay coins by themselves (25K when the friend joins, 50K
   at a first game), five pay cash as the friend earns ($0.50, $1.50, $3, $5, $10 = $20), the last three also need a streak of 7, 14 and 30
   days. A friend who used your code gets a welcome bonus of 7 coin gifts (2,000,000 coins) on the same milestones. Only money earned after
   joining counts. Cash goes to the Money Balance the moment it is claimed.

   A person: { n, age (days since joining), earned ($ since joining), days (streak), played, done[7], inactive (days, 0 = active) }.
   A friend who has not played for 7 days is inactive, until they play again (the rule a server applies; here the debug menu's scenarios
   set it). An inactive friend's avatar is grey, their status "Inactive for N days", and they come last in My referrals.
   Claiming is the only thing a player does to a milestone; everything else (a friend joins, time passes, a streak breaks) is what the debug
   dashboard makes happen (sim) and what a server would tell the app.

   What only the screen can do (where something is on the page, flying coins to a place) is set with referral.hooks, as the onboarding's is.
   The scenarios, the actions and the codes to try are here, and only here: the debug menu lists them (referralFeature in screens/referral-ui.js),
   and the website's web-app page shows that menu. */
import { toast } from "../ui/toast.js";
import { cashout } from "./cashout.js";
import { createStore } from "./store.js";
import { fmt } from "./format.js";
import { reducedMotion } from "./platform.js";

export const MY_CODE = "7K2Q-X9PM", FRIEND_CODE = "R4XB-82TN";
export const LINK = "https://bestplay.onelink.me/IZ8a/" + MY_CODE;
export const SHARE = "Join me on BestPlay with my code " + MY_CODE + " and get 200K coins to start!";
export const SHARE_TITLE = "BestPlay invite";
const COIN = "assets/home/coin.webp";
const CASH = "assets/home/cash.webp";

const round2 = (n) => Math.round(n * 100) / 100;

/* ---------- the 7 milestones ----------
   Inviter: 25K and 50K coins arrive by themselves, then 5 cash rewards that add up to $20.
   Invited friend: 7 coin gifts that add up to 2,000,000. Rewards 5 to 7 also need a streak of 7, 14 and 30 days. */
export const FR = [
  { t: "New friend joins with your code", auto: 0, coins: 25000 },
  { t: "New friend plays a first game", auto: 1, coins: 50000 },
  { t: "New friend earns $2", at: 2, cash: 0.5 },
  { t: "New friend earns $3", at: 3, cash: 1.5 },
  { t: "New friend earns $5 + 7-day streak", at: 5, days: 7, cash: 3 },
  { t: "New friend earns $10 + 14-day streak", at: 10, days: 14, cash: 5 },
  { t: "New friend earns $15 + 30-day streak", at: 15, days: 30, cash: 10 },
];
export const ME = [
  { t: "Join with an invite code", auto: 0, coins: 200000 },
  { t: "Play your first game", auto: 1, coins: 50000 },
  { t: "Earn $2", at: 2, coins: 100000 },
  { t: "Earn $3", at: 3, coins: 150000 },
  { t: "Earn $5 + 7-day streak", at: 5, days: 7, coins: 250000 },
  { t: "Earn $10 + 14-day streak", at: 10, days: 14, coins: 250000 },
  { t: "Earn $15 + 30-day streak", at: 15, days: 30, coins: 1000000 },
];

/* a person's progress: what each of the 7 steps is doing right now ("done", "ready" to claim, or "locked") */
export function person(o) {
  const p = { earned: 0, days: 0, played: false, done: [true, false, false, false, false, false, false], inactive: 0, ...o };
  if (p.played) p.done[1] = true;
  return p;
}
const reached = (p, i, list) => { const m = list[i]; return m.auto != null ? !!p.done[i] : p.earned >= m.at && (!m.days || p.days >= m.days); };
export const stateOf = (p, i, list) => (p.done[i] ? "done" : i >= 2 && reached(p, i, list) ? "ready" : "locked");
export const nDone = (p) => p.done.filter(Boolean).length;
export const readyOf = (p, list) => { const r = []; for (let i = 2; i < 7; i++) if (stateOf(p, i, list) === "ready") r.push(i); return r; };
export const nextTarget = (p, list) => { for (let i = 2; i < 7; i++) if (!p.done[i]) return i; return -1; };
export const readyCash = (s) => s.friends.reduce((a, f) => a + readyOf(f, FR).reduce((b, i) => b + FR[i].cash, 0), 0);
export const readyCount = (s) => s.friends.reduce((a, f) => a + readyOf(f, FR).length, 0);
export const earnedCash = (s) => s.friends.reduce((a, f) => a + FR.reduce((b, m, i) => b + (m.cash && f.done[i] ? m.cash : 0), 0), 0);
export const earnedCoins = (s) => s.friends.reduce((a, f) => a + FR.reduce((n, m, i) => n + (f.done[i] && m.coins || 0), 0), 0);
export const ago = (d) => (d === 0 ? "today" : d === 1 ? "yesterday" : d < 14 ? d + " days ago" : Math.floor(d / 7) + " weeks ago");
export const frStatus = (f) => (f.inactive ? "Inactive for " + f.inactive + " days" : "Joined " + ago(f.age));
export const frRank = (f) => (readyOf(f, FR).length ? 0 : f.inactive ? 3 : nDone(f) === 7 ? 2 : 1);   // ready first, then in progress, done, inactive
/** which of the four faces the Home banner has: a reward to claim, the welcome bonus, friends playing, or the invitation */
export function bannerKind(s) {
  if (readyCash(s) > 0) return "ready";
  if (s.redeemed && !(s.me && nDone(s.me) === 7)) return "gift";
  return s.friends.length ? "friends" : "hero";
}

/* ---------- what happens to the code a player types ----------
   A code for each answer a server could give, to try from the debug menu: [name, code]. No connection and your own code come first; after
   a code is used, every other one is "used". */
const ANSWERS = {
  ok: ["Valid", FRIEND_CODE],
  own: ["Your own", MY_CODE],
  bad: ["Unknown", "ZZZZ-0000"],
  old: ["Too old", "OLD1-0000"],
  offline: ["No connection", "NET0-0000"],
};
export const CODES = Object.values(ANSWERS);
const answer = (c) => Object.keys(ANSWERS).find((k) => ANSWERS[k][1] === c) || "bad";
const checkCode = (s, c) => { const r = answer(c); return r === "offline" || r === "own" ? r : s.redeemed ? "used" : r; };
export const MSG = {
  bad: "That code doesn't exist. Check it and try again.",
  own: "That's your own code. Share it with a friend instead.",
  used: "You've already used an invite code. Only one code per player.",
  old: "This code is for new players, and your account is too old for it.",
  offline: "No connection. Check your internet and try again.",
};
/** what a typed or pasted text becomes: no maxlength on the box (it would cut a pasted "code: R4XB-82TN" before this runs), so the code is found in it */
export function tidy(text) {
  const raw = String(text).toUpperCase(), hit = raw.match(/[A-Z0-9]{4}-[A-Z0-9]{4}/) || raw.match(/\b[A-Z0-9]{8}\b/);
  let v = (hit ? hit[0] : raw).replace(/[^A-Z0-9]/g, "").slice(0, 8);
  if (v.length > 4) v = v.slice(0, 4) + "-" + v.slice(4);
  return v;
}

/* ---------- the scenarios ----------
   where each starts (a path), and the chapter of the story it belongs to (for "Suggested next": 0 share your code, 1 a friend joins, 2 time
   passes, 3 claim, 4 more friends, 5 a streak breaks, 6 a friend's code, 7 the welcome bonus) */
export const SCENARIOS = [
  { id: "invite", label: "Invite a friend", at: "/", ch: 0 },
  { id: "redeem", label: "Got an invite code", at: "/referral", ch: 6 },
  { id: "link", label: "Opened an invite link", at: "/referral", ch: 6 },
  { id: "reward", label: "Reward ready to claim", at: "/", ch: 3 },
  { id: "push", label: "Push notification", at: "/", ch: 3 },
  { id: "many", label: "Many friends", at: "/", ch: 3 },
  { id: "welcome", label: "Welcome bonus", at: "/", ch: 7 },
];
// the coins are the Home's own for a player of a week (5,900,378). The cash is not kept here: there is one wallet, the cash-out's
// (core/cashout.js), which the Home's Cash out shows; a claim adds to it (recapGo).
const START_COINS = 5900378;

let S = null;                       // this run
let runs = 0, pushT = 0, sharing = false;   // sharing: the phone's share menu is open
const store = createStore(), emit = store.emit;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const alive = (s) => S === s;

// what only the screen can do: where something is (a rect in the page, or null) and flying coins from there to something
export const hooks = { rect: () => null, flyTo: () => Promise.resolve() };

function fresh(scn) {
  const at = SCENARIOS.find((x) => x.id === scn) || SCENARIOS[0];
  const s = {
    id: ++runs, scn, coins: START_COINS, redeemed: false, me: null, friends: [], hubTab: "hub",
    field: "", err: "", checking: false, linked: false, notice: false, fresh: false, did: {}, busy: false, nextN: 1, ch: at.ch,
    share: false, info: false, won: null, recap: null, cf: null, claim: null, push: null,
  };
  const ready = () => person({ n: 1, age: 3, earned: 2.1, days: 3, played: true });
  if (scn === "link") { s.field = FRIEND_CODE; s.linked = true; }
  if (scn === "reward" || scn === "push") s.friends = [ready()];
  if (scn === "many") s.friends = [
    ready(),
    person({ n: 2, age: 0, earned: 0, days: 0, played: false }),
    person({ n: 3, age: 5, earned: 1.2, days: 5, played: true }),
    person({ n: 4, age: 42, earned: 15.4, days: 31, played: true, done: [true, true, true, true, true, true, true] }),
    person({ n: 5, age: 21, earned: 0.6, days: 0, played: true, inactive: 14 }),
  ];
  if (scn === "many") s.coins += 325000;
  if (scn === "reward" || scn === "push") s.coins += 75000;
  if (scn === "welcome") { s.redeemed = true; s.me = person({ earned: 2.1, days: 2, played: true }); s.coins += 250000; }
  s.nextN = s.friends.length + 1;
  return s;
}

/* ---------- the story: the scenarios as one flow ----------
   The scenarios are seven places in one player's story, so "Suggested next" starts in the chapter the chosen scenario belongs to and goes
   on to the end. A chapter is over when its done() says so. That looks at what has happened, not at how, so someone going their own way is
   still placed right. A hint also names the button that makes it happen (pick), when the next step is something that happens rather
   than something to tap. */
const CH = [
  { hint: "Start by sharing your code", done: (s) => !!s.did.share },
  { hint: "Nobody has joined yet", pick: "join", done: (s) => s.friends.length > 0 },
  { hint: "A friend is in. Let time pass", pick: "week", done: (s) => readyCash(s) > 0 || !!s.did.claim },
  { hint: "A reward is ready. Claim it", done: (s) => readyCash(s) === 0 && !!s.did.claim },
  { hint: "More friends, more rewards", pick: "join", done: (s) => s.friends.length >= 3 },
  { hint: "What if a friend misses a day?", pick: "break", done: (s) => !!s.did.broke && !!s.did.seen },
  { hint: "Now the other side: a friend's link", pick: "link2", done: (s) => !!s.did.redeemed },
  { hint: "Let time pass to earn your bonus", pick: "week", done: (s) => !!s.did.mine },
];
// what the debug menu makes happen (sim): what a server would tell the app
export const LABEL = { join: "A friend joins", day: "A day passes", week: "A week passes", break: "A streak breaks", link2: "Open an invite link" };
const anyStreak = (s) => s.friends.concat(s.me ? [s.me] : []).some((p) => p.days > 0);
const chipOk = (s, id) => (id === "join" ? s.friends.length < 5 : id === "break" ? anyStreak(s) : id === "link2" ? !s.redeemed : true);
const somethingReady = (s) => readyCash(s) > 0 || !!(s.me && readyOf(s.me, ME).length);
function chapter(s) { while (s.ch < CH.length && CH[s.ch].done(s)) s.ch++; return s.ch; }

function pushReady(s, f, i) {
  s.push = { title: "Your friend reached milestone " + (i + 1), body: "Claim " + fmt.cash(FR[i].cash) + " now.", n: f.n };
  emit();
  clearTimeout(pushT);
  pushT = setTimeout(() => { if (alive(s) && s.push) { s.push = null; emit(); } }, 6000);
}

async function accepted(s) {
  s.busy = true; s.redeemed = true; s.me = person({ earned: 0.22, days: 1, played: true }); s.did.redeem = true;
  s.won = { coins: s.coins, amt: 200000, ready: false };   // the +200K lands on a clean screen and flies to its own balance
  emit();
  await sleep(reducedMotion() ? 200 : 1300);
  if (!alive(s)) return;
  await hooks.flyTo(hooks.rect('[data-rf="wonPile"]'), '[data-rf="wonBal"]', 14, COIN);
  if (!alive(s)) return;
  s.coins += 200000; s.won.coins = s.coins; s.busy = false; emit();
  await sleep(reducedMotion() ? 100 : 700);
  if (alive(s) && s.won) { s.won.ready = true; emit(); }
}

export const referral = {
  get state() { return S; },
  get on() { return !!S; },
  subscribe: store.subscribe,
  get version() { return store.version; },

  start(scn = "invite") {
    referral.stop();
    const s = (S = fresh(scn));
    emit();
    if (scn === "push") sleep(900).then(() => { if (alive(s) && s.friends[0]) pushReady(s, s.friends[0], 2); });
  },
  stop() {
    clearTimeout(pushT);
    const had = !!S; S = null;
    if (had) emit();
  },
  /** where a scenario begins (a path) */
  pathFor(scn) { return (SCENARIOS.find((x) => x.id === scn) || SCENARIOS[0]).at; },

  /* ---- the screens ---- */
  setTab(tab) { if (S) { S.notice = false; S.hubTab = tab; emit(); } },
  /** the banner opens the page that has what matters: a reward to claim, your own welcome bonus, your friends, or the invitation */
  bannerOpen() {
    const s = S; if (!s) return;
    s.notice = false;
    s.hubTab = readyCash(s) > 0 ? "friends" : s.redeemed && !(s.me && nDone(s.me) === 7) ? "hub" : s.friends.length ? "friends" : "hub";
    emit();
  },
  /** a friend's page: once a broken streak has been looked at, that part of the story is over */
  seen(f) { if (S && f && S.did.broke && f.streakBroke) { S.did.seen = true; emit(); } },

  /* ---- the code box ---- */
  setField(text) { const s = S; if (!s) return ""; s.field = tidy(text); s.err = ""; emit(); return s.field; },
  async redeem() {
    const s = S; if (!s || s.busy || s.checking || s.redeemed || s.field.length < 9) return;
    s.checking = true; s.err = ""; emit();
    await sleep(reducedMotion() ? 80 : 700);
    if (!alive(s)) return;
    s.checking = false;
    const r = checkCode(s, s.field);
    if (r !== "ok") { s.err = MSG[r]; emit(); return; }
    accepted(s);
  },
  /** one of the codes to try (the debug menu): into the box if it is on screen, else a word on what to open first */
  tryCode(code, where = {}) {
    const s = S; if (!s) return;
    if (s.redeemed || where.route !== "hub" || s.hubTab !== "hub") { toast(s.redeemed ? 'A code is already used. Start from "Got an invite code"' : "Open the invite hub's code box first"); return; }
    s.field = code; s.err = ""; emit();
  },
  wonDone() {
    const s = S; if (!s || !s.won || !s.won.ready) return;
    // gift 2 (a first game) is in too: this player has played, so the rewards page shows it collected (2/7), and its 50K are paid with the code
    s.won = null; s.coins += ME[1].coins; s.fresh = true; s.did.redeemed = true; emit();
    setTimeout(() => { if (alive(s)) { s.fresh = false; emit(); } }, 900);
  },

  /* ---- claiming ---- */
  async claimFriend(n, i) {
    const s = S; if (!s || s.busy) return;
    const f = s.friends.find((x) => x.n === n);
    if (!f || f.done[i] || stateOf(f, i, FR) !== "ready") return;
    s.busy = true;
    const m = FR[i];
    f.done[i] = true; s.claim = { amount: m.cash }; s.did.claim = true;
    const after = nextTarget(f, FR);   // what is next, once this one is done
    const recap = { k: "Milestone " + (i + 1) + " reached!", amt: m.cash, at: m.at, next: after > -1 ? { t: FR[after].t, v: FR[after].cash } : null };
    emit();
    await sleep(reducedMotion() ? 60 : 250);
    if (!alive(s)) return;
    s.recap = recap; s.busy = false; emit();
  },
  /** "Awesome!" on the recap: the cash flies to the cash balance in the top bar and the amount counts up there */
  async recapGo(from) {
    const s = S; if (!s || s.busy || !s.recap) return;
    s.busy = true;
    const amt = s.claim.amount, was = cashout.state.balance;
    s.recap = null; emit();
    await sleep(reducedMotion() ? 40 : 300);
    if (!alive(s)) return;
    s.cf = { coins: s.coins, cash: was, amt, plus: false }; emit();
    await sleep(reducedMotion() ? 80 : 420);
    if (!alive(s)) return;
    await hooks.flyTo(from, '[data-rf="cfCash"]', 8, CASH);
    if (!alive(s)) return;
    cashout.credit(amt); s.cf.cash = cashout.state.balance; s.cf.plus = true; s.busy = false; emit();
  },
  cfDone() { const s = S; if (!s || s.busy || !s.cf) return; s.cf = null; emit(); },
  /** a welcome gift: the coins fly to the balance on the page and it counts up */
  async claimMine(i, from) {
    const s = S; if (!s || s.busy || !s.me || s.me.done[i] || stateOf(s.me, i, ME) !== "ready") return;
    s.busy = true;
    const m = ME[i], p = s.me;
    p.done[i] = true; s.did.mine = true; emit();
    await hooks.flyTo(from, '[data-rf="welBal"]', 12, COIN);
    if (!alive(s)) return;
    s.coins += m.coins; s.busy = false; emit();
    if (nDone(p) === 7) toast("All 7 rewards claimed. 2,000,000 coins!");
  },

  /* ---- sharing ---- */
  copyCode() {
    const s = S; if (!s) return;
    s.did.copy = true;
    try { if (navigator.clipboard) navigator.clipboard.writeText(MY_CODE).catch(() => {}); } catch (e) {}
    toast("Code copied: " + MY_CODE);
  },
  /** "Share your code": the phone's own share menu (Android's, iOS's: the browser's Web Share API) with the message and the link. Where the browser
      has none, or will not open it, the app's own sheet (openShare). It has to be called straight from the tap: a browser opens its menu only for one. */
  async share() {
    const s = S; if (!s || sharing) return;
    const data = { title: SHARE_TITLE, text: SHARE, url: LINK };
    let can = false;
    try { can = typeof navigator.share === "function" && (typeof navigator.canShare !== "function" || navigator.canShare(data)); } catch (e) {}
    if (!can) { referral.openShare(); return; }
    sharing = true;
    try {
      await navigator.share(data);                 // it settles when an app was chosen
      if (alive(s)) { s.did.share = true; emit(); }
    } catch (e) {
      // a menu closed without a choice is an answer, not a problem; if the browser would not open it, the app's own sheet is there
      if (alive(s) && !(e && (e.name === "AbortError" || e.name === "InvalidStateError"))) referral.openShare();
    } finally { sharing = false; }
  },
  openShare() { if (S) { S.share = true; emit(); } },
  closeShare() { if (S && S.share) { S.share = false; emit(); } },
  sendTo(app) { const s = S; if (!s) return; s.did.share = true; s.share = false; emit(); toast(app === "More" ? "Shared" : "Sent with " + app); },
  copyMessage() {
    const s = S; if (!s) return;
    s.share = false; emit();
    try { if (navigator.clipboard) navigator.clipboard.writeText(SHARE + " " + LINK).catch(() => {}); } catch (e) {}
    toast("Message copied");
  },
  openInfo() { if (S) { S.info = true; emit(); } },
  closeInfo() { if (S && S.info) { S.info = false; emit(); } },

  /* ---- the notification: tapping it opens that friend (the path to go to) ---- */
  tapPush() {
    const s = S; if (!s || !s.push) return null;
    const n = s.push.n;
    clearTimeout(pushT); s.push = null; s.notice = false; s.hubTab = "friends"; emit();
    return "/referral/friend/" + n;
  },

  /* ---- what the debug dashboard makes happen: time passes, friends join ----
     It returns a path when the action has to take the player somewhere (an invite link opens the hub). */
  sim(a) {
    const s = S; if (!s || s.busy) return null;
    if (a === "link2") {
      // Another friend's invite link opens the hub. With no code used yet it fills the box in; after one, it says why not.
      s.hubTab = "hub"; s.err = "";
      if (s.redeemed) { s.notice = true; toast("You've already used an invite code"); }
      else { s.field = FRIEND_CODE; s.linked = true; }
      emit(); return "/referral";
    }
    if (a === "join") {
      const f = person({ n: s.nextN++, age: 0, earned: 0, days: 0, played: false });
      s.friends.push(f); s.coins += 25000; toast("Friend #" + f.n + " joined with your code. +25K coins");
      emit(); return null;
    }
    if (a === "break") {
      let any = false;
      s.friends.concat(s.me ? [s.me] : []).forEach((p) => { if (p.days > 0) { p.days = 0; p.streakBroke = true; any = true; } });
      if (any) s.did.broke = true;
      toast(any ? "Streaks reset to 0 days" : "No streaks to break yet"); emit(); return null;
    }
    const had = {}; s.friends.forEach((f) => { had[f.n] = readyOf(f, FR).join(); });
    const dd = a === "week" ? 7 : 1, mm = a === "week" ? 4.2 : 0.9;
    // Nobody has joined yet: the time that passes is the time since a friend joined with the shared code, so the first friend
    // joins at the start of it and is part-way by the end (this is the empty state's "A week passes").
    let spawned = 0;
    if (!s.friends.length && !s.me) {
      const f0 = person({ n: s.nextN++, age: 0, earned: 0, days: 0, played: false });
      s.friends.push(f0); s.coins += 25000; spawned = f0.n;
    }
    s.friends.forEach((f) => {
      f.age += dd; if (f.inactive) { f.inactive += dd; return; }
      f.streakBroke = false; f.earned = round2(f.earned + mm); f.days += dd;
      if (!f.played) { f.played = true; f.done[1] = true; s.coins += 50000; }
    });
    if (s.me) { s.me.streakBroke = false; s.me.earned = round2(s.me.earned + mm); s.me.days += dd; }
    let pushed = false;
    s.friends.forEach((f) => {
      const was = (had[f.n] || "").split(","), now = readyOf(f, FR).filter((i) => was.indexOf(String(i)) < 0);
      if (!pushed && now.length) { pushed = true; pushReady(s, f, now[0]); }
    });
    toast((spawned ? "Friend #" + spawned + " joined. " : "") + (a === "week" ? "A week passes" : "A day passes"));
    emit(); return null;
  },

  /** which part of the story the run is in (Play follows it, screens/referral-ui.js): 0 to chapters - 1, or chapters once it is over */
  chapter() { return S ? chapter(S) : 0; },
  chapters: CH.length,
  /** move on to the next part of the story without it happening (Play, when there is nothing for it to show: no streak to break) */
  skip() { if (S && S.ch < CH.length) { S.ch++; emit(); } },

  /** the line for "Suggested next" and the button that makes it happen; where = { route: "home" | "hub" | "pass" | "welcome" } */
  hint(where = {}) {
    const s = S; if (!s) return null;
    if (where.route === "hub" && s.hubTab === "friends" && !s.friends.length) return { text: "Nobody has joined yet", pick: "join", label: LABEL.join };   // the empty list waits for a friend
    if (somethingReady(s)) return { text: "A reward is ready. Claim it", pick: null, label: "" };
    const st = CH[chapter(s)];
    if (!st) return { text: "That's the whole flow", pick: null, label: "" };
    const pick = st.pick && chipOk(s, st.pick) ? st.pick : null;
    return { text: st.hint, pick, label: pick ? LABEL[pick] : "" };
  },
};
