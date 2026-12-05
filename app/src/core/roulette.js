/* The Cash Roulette: the wheel the Home's Roulette tile opens over the Home. It is a small state machine; the layer (screens/roulette-ui.js)
   only draws what it says, turns the wheel and calls its actions. The Figma page "Home - Roulette" draws its states: R1 · Spin by video,
   R2 · Free spin and R3 · Spinning, in the design of "Cash Roulette main v1", and the wheel's sections are components (Roulette/Section).

   The wheel has ten sections, clockwise from the pin at the top (SECTIONS). The spins come in rounds (ROUND): a few a rewarded video pays
   for (the button with the video icon: the video plays first, ad: Rewarded video over the dim, as in the onboarding, then the wheel turns),
   and the free spins a 2 Spins or 3 Spins section gives, which go first (the button with the Free ribbon). SPINS AVAILABLE is both. Every
   spin counts towards the Super Spin, ten of them (the bar under the wheel); the eleventh starts the count again.

   With none left at all the round is over and the next comes after a cooldown (ROUND.secs, from when the last spin went, or from when the
   app opens with none): the button shows the clock and the time left and does not answer, and the Home's Roulette tile shows the same in
   place of Spin!, its wheel still (Missions() in screens/home-cards.js). When it runs out the spins by video are back and the tile says
   Spin! and lights up again.

     open:     the layer is up                    spins:   free spins available (won on the wheel)
     ads:      spins by video left in this round
     count:    spins towards the Super Spin, 0..10 spinning: the wheel is turning (the button says Spinning…)
     ad:       the rewarded video of a spin by video is playing; the wheel turns when it ends
     angle:    where the wheel rests, in degrees clockwise (section i is under the pin at -36 * i)
     to:       where the turning wheel stops        win:     the section it stopped on, until the next spin
     coins:    the coins the wheel has paid (the Home adds them to its balance; $2 goes to the cash-out's wallet, core/cashout.js)
     back:     when the next round comes (ms, as Date.now()) while there are no spins left; null while there are some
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

// a round: this many spins by video (the design: 2 or 3), then, once they and any free ones are gone, this long until the next (the
// design's 02:45:35 on the button and the Home's Roulette tile, Figma Roulette/Button Clock and Home/Tile - Roulette No spins)
export const ROUND = { ads: 3, secs: 2 * 3600 + 45 * 60 + 35 };

// the states the debug dashboard starts, one Figma frame each (page "Home - Roulette"): the button's (Spin by video, Free spin, No spins
// left), and the bar empty and full (three states of progress)
export const SCENARIOS = {
  video: { name: "Spin by video · 3/10", spins: 0, ads: ROUND.ads, count: 3 },
  free: { name: "Free spin · 4/10", spins: 1, ads: ROUND.ads, count: 4 },
  out: { name: "No spins left · 3/10", spins: 0, ads: 0, count: 3 },
  none: { name: "None done · 0/10", spins: 0, ads: ROUND.ads, count: 0 },
  full: { name: "All done · 10/10", spins: 0, ads: ROUND.ads, count: 10 },
};

// the spin: a few whole turns, then it slows down onto the section, never quite on its middle
export const SPIN = { turns: 6, ms: 5600, wobble: SLICE / 2 - 6 };
// the rewarded video a spin by video plays first stands in for the ad: as long as the onboarding's (T.video in core/onboarding.js)
export const VIDEO_MS = 1900;

// every change keeps the cooldown in step with the spins left (refill) before the screens hear of it
const store = createStore(), emit = () => { refill(); store.emit(); };
let S = null, timer = 0;
S = fresh("video");
refill();

function fresh(scenario) {
  const sc = SCENARIOS[scenario];
  return { scenario, open: false, spins: sc.spins, ads: sc.ads, count: sc.count, spinning: false, ad: false, angle: 0, to: 0, win: null, coins: 0, next: null, back: null, run: (S ? S.run : 0) + 1 };
}

/** the spins left: free ones and those by video (a declaration: refill() needs it as the module starts) */
export function left(s) { return s.spins + s.ads; }

/* none left: the cooldown runs (from its full time, if it was not running) and the next round comes when it runs out; some: no cooldown.
   A phone asleep holds the timeout back, so it is checked again when the app is looked at. */
function refill() {
  const s = S;
  clearTimeout(timer);
  if (left(s) > 0) { s.back = null; return; }
  if (s.back == null) s.back = Date.now() + ROUND.secs * 1000;
  timer = setTimeout(due, Math.max(0, s.back - Date.now()));
}
function due() {
  const s = S;
  if (left(s) > 0 || s.back == null) return;
  if (Date.now() < s.back - 50) { refill(); return; }
  s.ads = ROUND.ads;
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
  /** n spins by video left and no free ones (the debug dashboard); with none, the next round comes in secs. Not while the video plays or
      the wheel turns */
  only(n, secs = ROUND.secs) {
    const s = S;
    if (s.spinning || s.ad) return;
    s.spins = 0; s.ads = n;
    s.back = n > 0 ? null : Date.now() + secs * 1000;
    emit();
  },

  /** Spin it!: a free spin turns the wheel at once; otherwise a spin by video, its rewarded video first, and the wheel turns when it
      ends; with none left, nothing (the cooldown) */
  spin() {
    const s = S;
    if (!s.open || s.spinning || s.ad || left(s) === 0) return false;
    s.win = null;
    if (s.spins > 0) { s.spins--; turn(s); return true; }
    s.ads--;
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
