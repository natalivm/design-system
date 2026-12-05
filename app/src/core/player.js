/* Who is playing: the scenario the app was started as. The real screens read it to decide what to show: the tutorials and the onboarding for
   a first-time player, none of them for a player of a week. It is kept across launches (a phone with no storage just forgets it).

     player.scenario              "first", "week", or null before one was chosen
     player.info                  { name, line, days, onboarding } of the chosen one
     player.set("week")           choose
     startAs(nav, "first")        choose and go where that player begins

   Where a scenario begins is the one place to change as the real screens arrive: a first-time player begins on the Home with the
   onboarding (core/onboarding.js: terms, coach marks, the missions card), a player of a week on the Home with none of it, and with the
   referral program (core/referral.js: the invite banner on the Home and its pages). */
import { onboarding } from "./onboarding.js";
import { referral } from "./referral.js";
import { createStore } from "./store.js";

const KEY = "bestplay.player";

export const SCENARIOS = {
  first: { name: "First-time player", line: "Tutorials and onboarding", about: "Starts with the welcome, the coach marks and the first reward.", days: 0, onboarding: true },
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

export function startAs(nav, id) {
  player.set(id);
  if (id === "first") { onboarding.start("first"); referral.stop(); }       // the onboarding is on the Home, for a first-time player only
  else { onboarding.stop(); referral.start("invite"); }                    // the referral program is for a player of a week
  if (nav.path !== "/") nav.go("/");
}
