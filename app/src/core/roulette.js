/* The Cash Roulette: the wheel the Home's Roulette tile opens over the Home. It is a small state machine; the layer (screens/roulette-ui.js)
   only draws what it says, turns the wheel and calls its actions. The Figma page "Home - Roulette" draws its states: R1 · Spin by video,
   R2 · Free spin and R3 · Spinning, in the design of "Cash Roulette main v1", and the wheel's sections are components (Roulette/Section).

   The wheel has ten sections, clockwise from the pin at the top (SECTIONS). A spin is a free one while there are spins available (a 2 Spins
   or 3 Spins section gives them), otherwise it is the one a rewarded video pays for (the button with the video icon): the video plays
   first (ad: Rewarded video over the dim, as in the onboarding), then the wheel turns. Every spin counts towards the Super Spin, ten of
   them (the bar under the wheel); the eleventh starts the count again.

   With no free spins left a new one comes back on a timer (REFILL): its clock starts when the last one goes (or when the app opens with
   none), and the Home's Roulette tile shows it instead of Spin!, its wheel still (Missions() in screens/home-cards.js). When it runs out
   the free spin is there, and the tile says Spin! and lights up again. A spin by video stays open all the while.

     open:     the layer is up                    spins:   free spins available
     count:    spins towards the Super Spin, 0..10 spinning: the wheel is turning (the button says Spinning…)
     ad:       the rewarded video of a spin by video is playing; the wheel turns when it ends
     angle:    where the wheel rests, in degrees clockwise (section i is under the pin at -36 * i)
     to:       where the turning wheel stops        win:     the section it stopped on, until the next spin
     coins:    the coins the wheel has paid (the Home adds them to its balance; $2 goes to the cash-out's wallet, core/cashout.js)
     back:     when the next free spin comes back (ms, as Date.now()) while there are none; null while there are some
     next:     the section the next spin stops on (the debug dashboard), or null for a random one */
import { cashout } from "./cashout.js";
import { createStore } from "./store.js";

// clockwise from the top; colour is the section's Roulette/Wedge (Figma), prize its layout (Prize = Coins, Cash, Spins)
export const SECTIONS = [
  { prize: "spins", amount: 2, colour: "orange" },
  { prize: "coins", amount: 1000, colour: "red" },
  { prize: "coins", amount: 500, colour: "blue" },
  { prize: "cash", amount: 2, colour: "purple" },
  { prize: "coins", amount: 250, colour: "green" },
  { prize: "spins", amount: 3, colour: "orange" },
  { prize: "coins", amount: 1000, colour: "red" },
  { prize: "coins", amount: 500, colour: "blue" },
  { prize: "cash", amount: 2, colour: "purple" },
  { prize: "coins", amount: 250, colour: "green" },
];
export const SLICE = 360 / SECTIONS.length;
export const SUPER = 10;
/** what a section says on the wheel: 1000, $2, 3 (Spins) */
export const label = (sec) => (sec.prize === "cash" ? "$" + sec.amount : String(sec.amount));
/** what it pays, in words */
export const words = (sec) => (sec.prize === "cash" ? "$" + sec.amount : sec.prize === "spins" ? sec.amount + " free spins" : sec.amount + " coins");

// the states the debug dashboard starts: Figma's two with a button each (R1, R2), and the bar empty and full (three states of progress)
export const SCENARIOS = {
  video: { name: "Spin by video · 3/10", spins: 0, count: 3 },
  free: { name: "Free spin · 4/10", spins: 1, count: 4 },
  none: { name: "None done · 0/10", spins: 0, count: 0 },
  full: { name: "All done · 10/10", spins: 0, count: 10 },
};

// the spin: a few whole turns, then it slows down onto the section, never quite on its middle
export const SPIN = { turns: 6, ms: 5600, wobble: SLICE / 2 - 6 };
// the rewarded video a spin by video plays first stands in for the ad: as long as the onboarding's (T.video in core/onboarding.js)
export const VIDEO_MS = 1900;
// with none left, a free spin comes back this long after the last one went (the design's 02:45:35 on the Home's Roulette tile, Figma
// "Home/Tile - Roulette", No spins and Spin label), and this many of them
export const REFILL = { secs: 2 * 3600 + 45 * 60 + 35, spins: 1 };

// every change keeps the clock of the free spins in step with their count (refill) before the screens hear of it
const store = createStore(), emit = () => { refill(); store.emit(); };
let S = null, timer = 0;
S = fresh("video");
refill();

function fresh(scenario) {
  const sc = SCENARIOS[scenario];
  return { scenario, open: false, spins: sc.spins, count: sc.count, spinning: false, ad: false, angle: 0, to: 0, win: null, coins: 0, next: null, back: null, run: (S ? S.run : 0) + 1 };
}

/* none left: the clock runs (from its full time, if it was not running) and the free spin comes back when it runs out; some: no clock.
   A phone asleep holds the timeout back, so it is checked again when the app is looked at. */
function refill() {
  const s = S;
  clearTimeout(timer);
  if (s.spins > 0) { s.back = null; return; }
  if (s.back == null) s.back = Date.now() + REFILL.secs * 1000;
  timer = setTimeout(due, Math.max(0, s.back - Date.now()));
}
function due() {
  const s = S;
  if (s.spins > 0 || s.back == null) return;
  if (Date.now() < s.back - 50) { refill(); return; }
  s.spins += REFILL.spins;
  emit();
}
document.addEventListener("visibilitychange", () => { if (!document.hidden) due(); });

// the wheel turns: onto the section the debug dashboard picked, or a random one
function turn(s) {
  const i = s.next != null ? s.next : Math.floor(Math.random() * SECTIONS.length);
  s.next = null;
  s.to = stopAt(i, s.angle);
  s.spinning = true;
  emit();
}

/** where the wheel stops to show section i under the pin, turning clockwise from `from` */
export function stopAt(i, from, turns = SPIN.turns, wobble = (Math.random() * 2 - 1) * SPIN.wobble) {
  const rest = -i * SLICE + wobble;
  return from + turns * 360 + (((rest - from) % 360) + 360) % 360;
}

/** which section is under the pin when the wheel is at `angle` */
export const under = (angle) => ((Math.round(-angle / SLICE) % SECTIONS.length) + SECTIONS.length) % SECTIONS.length;

export const roulette = {
  get state() { return S; },
  subscribe: store.subscribe,
  get version() { return store.version; },

  /** a state of the debug dashboard (SCENARIOS), with the layer up */
  start(scenario, open = true) { if (!SCENARIOS[scenario]) return; const coins = S.coins; S = fresh(scenario); S.coins = coins; S.open = open; emit(); },
  /** a new player (core/player.js): nothing won yet */
  reset() { S = fresh("video"); emit(); },
  /** the Home's Roulette tile */
  open() { if (!S.open) { S.open = true; emit(); } },
  /** Close x, the phone's back. Not while the video plays or the wheel turns: the prize is on its way */
  close() { if (S.open && !S.spinning && !S.ad) { S.open = false; S.win = null; emit(); } },
  /** the next spin stops on this section (the debug dashboard); null: a random one */
  rig(i) { S.next = i; emit(); },
  /** n free spins (the debug dashboard); with none, the next comes back in secs. Not while the video plays or the wheel turns */
  free(n, secs = REFILL.secs) {
    const s = S;
    if (s.spinning || s.ad) return;
    s.spins = n;
    s.back = n > 0 ? null : Date.now() + secs * 1000;
    emit();
  },

  /** Spin it!: a free spin turns the wheel at once; with none left, the rewarded video plays first and the wheel turns when it ends */
  spin() {
    const s = S;
    if (!s.open || s.spinning || s.ad) return false;
    s.win = null;
    if (s.spins > 0) { s.spins--; turn(s); return true; }
    s.ad = true;
    emit();
    setTimeout(() => { if (S === s && s.ad) { s.ad = false; turn(s); } }, VIDEO_MS);
    return true;
  },
  /** the wheel has stopped (the layer calls it when its turn ends): count the spin and pay what it stopped on */
  landed() {
    const s = S;
    if (!s.spinning) return null;
    s.spinning = false;
    s.angle = ((s.to % 360) + 360) % 360;
    const i = under(s.angle), sec = SECTIONS[i];
    s.win = i;
    s.count = s.count >= SUPER ? 1 : s.count + 1;
    if (sec.prize === "coins") s.coins += sec.amount;
    else if (sec.prize === "spins") s.spins += sec.amount;
    else cashout.credit(sec.amount);
    emit();
    return sec;
  },
};
