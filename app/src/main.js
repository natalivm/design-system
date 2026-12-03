/* The app starts here: the screens and their routes, the debug dashboard on top, the updates, and the end of the launch animation. To add
   a screen: write it in screens/, add a route here, and link to it with nav.go("/path"). A route with watching: true is one you
   watch for a while (a prototype in a frame): an update never reloads the app while one is on top. The debug dashboard (core/debug.js)
   shows what is open: a screen puts its groups in with debug.set, a feature with debug.feature. */
import { html, render } from "../vendor/htm-preact.js";
import { createNav } from "./core/nav.js";
import { DebugLayer, debug } from "./core/debug.js";
import { SCENARIOS, player, startAs } from "./core/player.js";
import { onboarding } from "./core/onboarding.js";
import { cashout } from "./core/cashout.js";
import { FLOW as CASHOUT } from "./core/cashout-flow.js";
import { embed, startEmbed } from "./core/embed.js";
import { startUpdates } from "./core/update.js";
import { Home } from "./screens/home.js";
import { Player } from "./screens/player.js";

// A prototype opens full screen at /prototypes/<id>/auto or /manual (a link, a home-screen shortcut, or a button on a real screen later).
// There is no list of them: they are reached from the screens that lead to them.
const routes = [
  { pattern: "/", screen: Home },
  { pattern: "/prototypes/:id/:mode", screen: Player, watching: true },
];

const nav = createNav(document.getElementById("layers"), routes);
render(html`<${DebugLayer} nav=${nav} />`, document.getElementById("overlay"));

// "Start from", as in the prototypes' menus: the same two players as in the sheet Home opens with, with the chosen one lit
const scenarios = () => debug.set("scenarios", { title: "Start from", scope: ["/"], items: Object.entries(SCENARIOS).map(([id, s]) => ({ label: s.name, pick: player.scenario === id, run: () => startAs(nav, id) })) });
scenarios();
player.subscribe(scenarios);

// where to start the first-time player's onboarding from, as the prototype's menu had it
const ob = (label, scenario) => ({ label, pick: onboarding.on && onboarding.state.scenario === scenario, run: () => { player.set("first"); onboarding.start(scenario); if (nav.path !== "/") nav.go("/"); } });
const onboardingGroup = () => debug.set("onboarding", { title: "Onboarding", scope: ["/"], items: [ob("First launch", "first"), ob("Second task", "progress"), ob("Push notification", "push"), ob("All missions done", "complete")] });
onboardingGroup();
onboarding.subscribe(onboardingGroup);

// where the cash-out starts from: the flow's scenarios (design-system/cashout-flow.json), each on the Home with its balance
const cashGroup = () => debug.set("cashout", { title: "Cash out", scope: ["/"], items: Object.entries(CASHOUT.scenarios).map(([id, sc]) => ({
  label: sc.name, pick: cashout.state.scenario === id, run: () => { cashout.start(id); if (nav.path !== "/") nav.go("/"); } })) });
cashGroup();
cashout.subscribe(cashGroup);

if (!embed) startUpdates(nav);   // in the state viewer an update must not reload the frame

// The launch animation (index.html, styles.css) plays for about 1.2 s from the first paint. Home is already there underneath; when the
// animation has had its time the splash fades out and Home's parts rise in (#app.launched). A slow start only shortens the wait.
const SPLASH_MS = embed ? 0 : matchMedia("(prefers-reduced-motion: reduce)").matches ? 450 : 1300;
const painted = performance.getEntriesByType("paint").map((e) => e.startTime).filter(Boolean);
const since = painted.length ? Math.min(...painted) : performance.now();   // not painted yet (rare): it plays in full from now
setTimeout(() => {
  document.getElementById("app").classList.add("launched");
  const splash = document.getElementById("splash");
  if (splash) { splash.classList.add("gone"); setTimeout(() => splash.remove(), 450); }
}, Math.max(0, SPLASH_MS - (performance.now() - since)));
// opened by the website's state viewer: at that state of the flow. The onboarding is a first-time player's; the cash-out is shown on the
// Home of a player of a week, with no onboarding over it.
if (embed) startEmbed({
  onboarding: { machine: onboarding, setup: () => player.set("first") },
  cashout: { machine: cashout, setup: () => { player.set("week"); onboarding.stop(); } },
});
