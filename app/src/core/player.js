/* Who is playing: the scenario the app was started as. The real screens read it to decide what to show: the tutorials and the onboarding for
   a first-time player (in coins, or in cash with the bar to the first cash out), none of them for a player of a week. It is kept across
   launches (a phone with no storage just forgets it).

     player.scenario              "first", "cash", "week", or null before one was chosen
     player.info                  { name, line, days, onboarding } of the chosen one
     player.set("week")           only the choice (become() is what switches player)
     become("first", from)        be that player, with what that player has: every way of switching player goes through it
     startAs(nav, "first")        become that player and go where that player begins: the Home

   Where a scenario begins is the one place to change as the real screens arrive: a first-time player begins on the Home with the
   onboarding (core/onboarding.js: terms, coach marks, the missions card) and the onboarding's cash in the wallet, a first-time player of
   the cash version the same onboarding paying cash, and the bar to the first cash out (core/first-cash.js), a player of a week on
   the Home with none of it, and with the referral program (core/referral.js: the invite banner on the Home and its pages) and the
   cash-out's own wallet (core/cashout.js). */
import { onboarding } from "./onboarding.js";
import { referral } from "./referral.js";
import { cashout } from "./cashout.js";
import { firstCash } from "./first-cash.js";
import { createStore } from "./store.js";

const KEY = "bestplay.player";

export const SCENARIOS = {
  // cash: what the first-time player's Cash out shows and pays (the Figma page "Home - Onboarding")
  first: { name: "First-time player", line: "Tutorials and onboarding", about: "Starts with the welcome, the coach marks and the first reward.", days: 0, onboarding: true, cash: 5.37 },
  // the product brief "Min cashout progress bar": the onboarding in cash, and a bar on the Home to the first cash out (core/first-cash.js)
  cash: { name: "First-time player, cash", line: "Onboarding in cash, first cash out bar", about: "The new onboarding: rewards in real cash and a bar to the first $10 cash out.", days: 0, onboarding: true, cash: 0 },
  week: { name: "Player for a week", line: "No tutorials, no onboarding", about: "Straight into the app, as someone who has been playing for a week.", days: 7, onboarding: false },
};

let scenario = null;
try { const s = localStorage.getItem(KEY); if (SCENARIOS[s]) scenario = s; } catch (e) {}
const store = createStore();

export const player = {
  get scenario() { return scenario; },
  get info() { return scenario ? SCENARIOS[scenario] : null; },
  set(id) {
    if (!SCENARIOS[id]) return;
    scenario = id;
    try { localStorage.setItem(KEY, id); } catch (e) {}
    store.emit();
  },
  subscribe: store.subscribe,
  get version() { return store.version; },
};

/** Be this player, from the start. A first-time player has the onboarding (from its scenario `from`, or its first) and the onboarding's
    cash in the wallet, and no referral program; the cash version's has the onboarding paying cash and the first cash out's bar (from its
    point on the bar `from`, FLOW.cash.scenarios, or its start), and no referral program; a player of a week has the referral program (from
    `from`, or the invitation) and the cash-out's "earned" wallet, and no onboarding. */
export function become(id, from) {
  if (!SCENARIOS[id]) return;
  player.set(id);
  if (id !== "cash") firstCash.stop();
  if (id === "first") { referral.stop(); cashout.start("earned", SCENARIOS.first.cash); onboarding.start(from || "first"); }
  else if (id === "cash") { referral.stop(); firstCash.start(from || "start"); }
  else { onboarding.stop(); cashout.start("earned"); referral.start(from || "invite"); }
}

export function startAs(nav, id, from) {
  become(id, from);
  nav.home();
}
