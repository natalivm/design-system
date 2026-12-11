/* The $4,000 Treasure Trove, the event: a small state machine. The page (screens/trove.js) and the popups (screens/trove-popups.js) only
   draw what it says and call its actions. Figma: page "Home · Components and screen", section "Treasure Trove flow" (Trove 1 to Trove 15)
   and its components (section "Treasure Trove flow components": Trove/Info, Trove/Share block, Trove/Popup, Trove/Qualification,
   Trove/Prize, Trove/Bell, Trove/Page).

   The player collects emeralds from the Emerald Box and by playing the games on the Trove page; 2000 of them (GOAL) qualify for the
   event (before that the page shows "Qualifying Emeralds" and the emerald bar). When it ends, the $4,000 (PRIZE) is shared out by the
   emeralds: the player's share is PRIZE x their emeralds / everyone's. Everyone else keeps collecting all the time (RATE a second), so
   while the player is away their share drops, and a box or a game puts it up again:

     - coming into the game, on the Home: the intro (popup "intro": the event, the box, "Start collecting Emeralds" and the bar at 0).
       Go to Event opens the page; tapping beside it leaves the player on the Home.
     - the Emerald Box (open()): two boxes (BOXES) to open, each a rewarded video (video "box", VIDEO_MS), then its emeralds (BOX_GAIN)
       fly from the box to the bar, as a game's do. With both open there is no box (Out of stock) until the cooldown runs out (boxAt:
       Next Box available in, BOX_WAIT); -1h (minus()) is a rewarded video too (video "minus") that takes an hour off it. When it runs out
       (or the debug menu, boxesBack()) the two boxes are back, before and after qualifying: past 2000 they keep growing the share.
     - a game card plays the game (playing, PLAY_MS: the game is open), then the player is back on the page with its emeralds (gain, by
       the game's speed: GAIN), which fly to the bar (the page calls collect() when they land); once qualified the share counts up to
       its new value in its small decimals (the page calls settle() when it is there). Crossing 2000 puts up You're in (popup "in");
       its Keep Playing is a rewarded video (video "in"), then the page, qualified: "Grow your share" with the share in dollars, and
       the share block (all players' emeralds, the player's, and their share as a percentage: Trove/Share block).
     - coming to the page from elsewhere (enter()), the share counts down from what the player last saw (seen) to what it is now: others
       collected meanwhile.
     - on the Home, a reminder (remind, set after every game, box and the run's start): the intro first, then Get More (popup "more")
       before 2000, Keep Going ("going", with the share block) after. Keep Playing opens the Trove page. The app does not put these up
       on the Home now (HOME_POPUPS in screens/trove.js); the website's state links still show them.
     - the event ends (end(): the debug menu, or the story): on the Home, You won ("won") with the prize and the share block; or, not
       qualified, Oh no ("missed", Okay; "notify" with notifications off: Notify me!, with the bell). Claim! (claim()) shows the prize
       over the Home and flies it to Cash out (the popups' layer calls claimed() when it has landed; the cash-out's wallet,
       core/cashout.js, gets it). Then the event has ended (phase "ended", Figma Trove 15), the prize collected (or Oh no's Okay or
       Notify me tapped), and the next one is not ready yet: the Home's banner says Event Ended, its title with no timer and no emerald
       bar, and opens the Previous rewards page (/trove/rewards), which has the one that ended (previous), its header saying Event
       Ended with the player's share. When the next event starts (begin(): the debug menu, until a server says so) it is at 0.

     on:        the event is live (in the app for every player, from its start; on the website in the Trove flow)
     mine:      the player's emeralds          others: everyone else's, at the run's start (more as time goes: othersNow)
     phase:     "on" while the event runs, "over" once it has ended and its result is up, "ended" once the result is dealt with and
                until the next event starts (begin())
     seen:      the share the player last saw on the page (null: never), from/target: what the page counts from and to now
     oseen:     what all players had collected when the player last saw it (null: never), ofrom/oto: what the page counts from and to now
                (All Emeralds collected, on the share block)
     playing:   the game that is open, or null          gain: emeralds back from a game or a box, on their way to the bar
     video:     the rewarded video playing: "box" (Open), "minus" (-1h) or "in" (You're in's Keep Playing), or null
     busy:      something is on its way (the emeralds, the count, the claim): nothing to tap
     popup:     null, "intro", "more", "in", "going", "won", "missed" or "notify"
     intro:     the intro is still to come (the run's start, on the Home)
     notify:    the player has notifications on (Oh no then says Okay, not Notify me)
     claim:     the prize being claimed (the claim moment), or null      games: games played this event
     opened:    boxes opened of the two          boxAt: when they are back (ms), 0 while there are boxes to open
     count:     a new count of the share on the page (it changes each time one starts)      last: the game played last
     page:      the Trove page is open (enter() and leave(), from the page)
     previous:  the event that ended: { mine, prize, rank } (Previous rewards) */
import { createStore } from "./store.js";

export const PRIZE = 4000, GOAL = 2000;
// what everyone collected when the event ends (Figma "You won": All Emeralds collected), and everyone else's at the start of a run
export const END_TOTAL = 22000000;
const OTHERS = 14400000, RATE = 6000;
// emeralds a game gives, by its speed on the game card (Figma Trove/Game card Speed): 1250 + a Hyper game is 2000
export const GAIN = { hyper: 750, fast: 330, slow: 110 };
export const PLAY_MS = 2200;
// the Emerald Box: two to open, then the cooldown until they are back (Figma "Next Box available in 2h 45 m"), an hour off it with -1h;
// each video as long as the Home's
export const BOXES = 2, BOX_GAIN = 250, BOX_WAIT = (2 * 60 + 45) * 60, HOUR = 3600;
const VIDEO_MS = 1900;
// what the player had seen an hour before the run starts: the first visit shows the drop
const AN_HOUR = 400000;
// the event before this one, until one ends in the app (Figma Trove 14 · Previous rewards)
const SAMPLE = { mine: 3080, prize: 0.56, rank: 1890 };
// the winners of the event that ended (Figma Trove 14, its six): their emeralds and what they won
export const WINNERS = [
  ["Isabelle M", 550000], ["Lulu K", 481250], ["Olivero S", 440000], ["Mimi R", 412500], ["Noah P", 385000], ["Ava T", 357500],
].map(([name, mine], i) => ({ rank: i + 1, name, mine, prize: Math.round(PRIZE * mine / END_TOTAL * 100) / 100 }));

// where the debug menu starts it (the Figma frames): the event from its start, the first (where the app and the website's flow start:
// the intro on the Home), then a player in the middle of it
export const SCENARIOS = {
  none: { name: "From the start · 0/2000", mine: 0, intro: true },
  almost: { name: "Almost qualified · 1250/2000", mine: 1250, opened: BOXES },
  qualified: { name: "Qualified · 2750", mine: 2750, games: 2 },
  won: { name: "Event over · won", mine: 3080, over: true },
  missed: { name: "Event over · missed", mine: 1250, over: true },
  ended: { name: "Event ended · next one not ready", mine: 0, ended: true },
};

const store = createStore(), emit = () => store.emit();
let S = null;
S = fresh("none", false);

function fresh(scenario, on) {
  const sc = SCENARIOS[scenario];
  const s = { scenario, on, run: (S ? S.run : 0) + 1, t0: Date.now(), mine: sc.mine, others: OTHERS, phase: "on", seen: null, from: 0, target: 0,
    playing: null, video: null, gain: 0, busy: false, popup: null, intro: !!sc.intro, notify: S ? S.notify : true, claim: null, claimed: false,
    games: sc.games || 0, remind: true, previous: S ? S.previous : null, pendingIn: false, count: 0, last: null, page: false,
    opened: sc.opened || 0, boxAt: sc.opened >= BOXES ? Date.now() + BOX_WAIT * 1000 : 0, oseen: null, ofrom: OTHERS, oto: OTHERS };
  if (sc.mine) { s.seen = share(s.mine, s.others - AN_HOUR); s.oseen = s.others - AN_HOUR + s.mine; }
  if (sc.over) { s.phase = "over"; s.remind = false; s.popup = resultOf(s); }
  if (sc.ended) { s.phase = "ended"; s.remind = false; }
  return s;
}

/** everyone else's emeralds now: more every second of the run */
const othersNow = (s) => s.others + Math.round(RATE * (Date.now() - s.t0) / 1000);
/** the player's share of the prize, in dollars */
export function share(mine, others) { return mine > 0 ? PRIZE * mine / (others + mine) : 0; }
/** what all players have collected now (at the end: END_TOTAL, or more) */
export const totalOf = (s) => (s.phase === "over" ? Math.max(END_TOTAL, othersNow(s) + s.mine) : othersNow(s) + s.mine);
/** the player's share now, in dollars, and as a part of everything collected */
export const shareOf = (s) => (s.phase === "over" ? PRIZE * s.mine / totalOf(s) : share(s.mine, othersNow(s)));
export const partOf = (s) => (s.mine > 0 ? s.mine / totalOf(s) : 0);
/** the prize the player wins, to the cent */
export const prizeOf = (s) => (s.mine >= GOAL ? Math.round(shareOf(s) * 100) / 100 : 0);
/** the share as "Grow your share" writes it (Trove/Info, Trove/Title Show = Share): the cents, then the next five decimals ("$0.02",
    "76338") */
export function cents(v) { const t = Math.max(0, v).toFixed(7), i = t.indexOf("."); return ["$" + t.slice(0, i + 3), t.slice(i + 3)]; }
/** a part of everything collected as the share block writes it: a percentage, to three decimals ("0.014%") */
export const percent = (part) => (Math.max(0, part) * 100).toFixed(3) + "%";
/** the count on the emerald bar: "1250 /  2000" (Figma's two spaces), the emeralds alone once qualified */
export const countOf = (mine) => (mine >= GOAL ? String(mine) : `${mine} /  ${GOAL}`);
/** the emerald bar of the Home event banner and the Events August card: the player's emeralds, from 0 / 2000 (as the event starts, and
    where it is not live: the website's other flows, the Storybook). said: the count in words, for a screen reader */
export function barOf(s = S) {
  return { count: countOf(s.mine), done: Math.min(1, s.mine / GOAL), said: s.mine >= GOAL ? `${s.mine}, qualified` : `${s.mine} of ${GOAL}` };
}
const resultOf = (s) => (s.mine >= GOAL ? "won" : s.notify ? "missed" : "notify");
/** there is a box to open */
export const boxReady = (s = S) => s.opened < BOXES && !s.boxAt;
// the cooldown has run out: the boxes are back
function due(s) { if (s.boxAt && Date.now() >= s.boxAt) { s.opened = 0; s.boxAt = 0; } }
// nothing else going on: a box, a game or -1h can start
const free = (s) => s.phase === "on" && !s.playing && !s.video && !s.busy && !s.popup;
// a rewarded video, then f (unless another run has started meanwhile)
function watch(s, kind, f) {
  s.video = kind; emit();
  setTimeout(() => { if (S !== s) return; s.video = null; f(); emit(); }, VIDEO_MS);
}

// the page counts all players' emeralds from what the player saw last to what they are now, with the share
function counted(s) { const o = othersNow(s) + s.mine; s.ofrom = s.oseen == null ? o : s.oseen; s.oto = o; s.oseen = o; }

// the result is dealt with: the event has ended, kept for Previous rewards, and the next one, from nothing, waits to start (begin(); no
// intro then: the player is in the game already)
function next(s, prize) {
  const prev = { mine: s.mine, prize, rank: prize > 0 ? SAMPLE.rank : null };
  S = fresh("ended", s.on);
  S.previous = prev; S.claimed = prize > 0;
  emit();
}

export const trove = {
  get state() { return S; },
  subscribe: store.subscribe,
  get version() { return store.version; },
  get previous() { return S.previous || SAMPLE; },

  /** a scenario of the debug menu (SCENARIOS), live */
  start(scenario = "none") { if (!SCENARIOS[scenario]) throw new Error(scenario); S = fresh(scenario, true); emit(); },
  /** one state of the flow as it is drawn, for the website (embed's show): a scenario with some of its fields set */
  pose(scenario, fields) { S = fresh(scenario, true); Object.assign(S, fields); emit(); },
  /** a new player: the event from its start (live in the app, for a first-time player as for one of a week) */
  reset(on) { S = fresh("none", on); emit(); },
  /** the event stops being live (another flow on the website) */
  stop() { if (S.on || S.popup) { S = fresh("none", false); emit(); } },

  /** the page comes in: count from the share the player last saw to what it is now (called while the page draws, so it is told just
      after) */
  enter() {
    const s = S, now = shareOf(s);
    s.page = true;
    due(s); counted(s);
    s.from = s.seen == null ? now : s.seen; s.target = now; s.count++;
    s.busy = s.busy || s.from !== now;
    queueMicrotask(emit);
    return s;
  },
  /** the page has gone: what it was counting is seen */
  leave() { const s = S; if (!s.page) return; s.page = false; if (s.busy && !s.gain && !s.playing && s.claim == null) { s.seen = s.target; s.busy = false; } emit(); },
  /** others collect a lot (the debug menu): the share drops and All Emeralds collected counts up, at once if the page is open, else
      when it next opens */
  others(n = 400000) {
    const s = S;
    s.others += n;
    if (s.page && s.phase === "on" && !s.busy) {
      counted(s);
      if (s.mine > 0) { s.from = s.seen == null ? s.target : s.seen; s.target = shareOf(s); s.busy = true; }
      s.count++;
    }
    emit();
  },
  /** the count on the page has got there */
  settle() {
    const s = S;
    s.seen = s.target; s.busy = false;
    if (s.pendingIn) { s.pendingIn = false; s.popup = "in"; }
    emit();
  },

  /** a game card: the game opens, and when the player is back its emeralds are on their way (key: which card, where they fly from) */
  play(name, speed, key = name) {
    const s = S;
    if (!free(s)) return false;
    s.playing = name; s.last = key; emit();
    setTimeout(() => {
      if (S !== s) return;
      s.playing = null; s.gain = GAIN[speed] || GAIN.slow; s.games++; s.busy = true; s.remind = true;
      emit();
    }, PLAY_MS);
    return true;
  },
  /** the Emerald Box's Open: a rewarded video, then the box's emeralds are on their way, from the box (last "box"); the second one starts
      the cooldown until the boxes are back */
  open() {
    const s = S;
    due(s);
    if (!free(s) || !boxReady(s)) return false;
    watch(s, "box", () => {
      s.opened++; s.gain = BOX_GAIN; s.last = "box"; s.busy = true; s.remind = true;
      if (s.opened >= BOXES) s.boxAt = Date.now() + BOX_WAIT * 1000;
    });
    return true;
  },
  /** -1h on the empty box: a rewarded video, then an hour off the cooldown (the boxes are back if that was the last of it) */
  minus() {
    const s = S;
    due(s);
    if (!free(s) || !s.boxAt) return false;
    watch(s, "minus", () => { s.boxAt -= HOUR * 1000; due(s); });
    return true;
  },
  /** the boxes are back (the cooldown has run out; the debug menu, the story): two to open again */
  boxesBack() { const s = S; if (boxReady(s)) return; s.opened = 0; s.boxAt = 0; emit(); },
  /** the emeralds have landed on the bar: count them in, and the share up */
  collect() {
    const s = S;
    if (!s.gain) return;
    const was = s.mine;
    s.mine += s.gain; s.gain = 0;
    s.from = s.seen == null ? shareOf({ ...s, mine: was }) : s.seen; s.target = shareOf(s); s.busy = true; s.count++;
    counted(s);
    if (was < GOAL && s.mine >= GOAL) s.pendingIn = true;
    emit();
  },

  /** the reminder on the Home (the feature calls it when the Home is on top): the intro at the run's start, then Get More or Keep Going */
  remind() {
    const s = S;
    if (!s.on || !s.remind || s.popup || s.phase !== "on") return false;
    s.remind = false;
    s.popup = s.intro ? "intro" : s.mine >= GOAL ? "going" : "more";
    s.intro = false;
    emit();
    return true;
  },
  /** a popup's way out: Keep Playing, Go to Event, Okay, a tap beside the intro. You're in's Keep Playing is a rewarded video first */
  close() {
    const s = S;
    if (!s.popup || s.popup === "won") return;
    const was = s.popup;
    s.popup = null;
    if (was === "in") { watch(s, "in", () => {}); return; }
    emit();
    if (was === "missed") next(s, 0);
  },
  /** Notify me! (Oh no with notifications off): notifications on, and the next event */
  notifyMe() { const s = S; if (s.popup !== "notify") return; s.notify = true; s.popup = null; emit(); next(s, 0); },
  /** notifications on or off (the debug menu): which Oh no the player gets */
  setNotify(on) { S.notify = on; if (S.popup === "missed" || S.popup === "notify") S.popup = resultOf(S); emit(); },

  /** the next event starts (the debug menu), from 0: the banner has its title's timer and the emerald bar again */
  begin() { const s = S; if (s.phase !== "ended") return; s.phase = "on"; s.scenario = "none"; s.t0 = Date.now(); emit(); },
  /** the event ends: its result on the Home */
  end() { const s = S; if (s.phase !== "on" || s.playing || s.video) return; s.phase = "over"; s.busy = false; s.gain = 0; s.popup = resultOf(s); emit(); },
  /** Claim! on You won: the prize over the Home, on its way to Cash out */
  claim() { const s = S; if (s.popup !== "won") return; s.popup = null; s.claim = prizeOf(s); s.busy = true; emit(); },
  /** the prize has landed in Cash out (the popups' layer): the next event */
  claimed() { const s = S; if (s.claim == null) return; const prize = s.claim; s.claim = null; next(s, prize); },
};
