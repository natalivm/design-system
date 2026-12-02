/* The app starts here: the screens and their routes, the debug dashboard on top, the updates, and the end of the launch animation. To add
   a screen: write it in screens/, add a route here, and link to it with nav.go("/path"). A route with ownDebug: true has its own debug menu
   (a prototype in a frame), so the app's "i" is not drawn over it. */
import { html, render } from "../vendor/htm-preact.js";
import { createNav } from "./core/nav.js";
import { DebugLayer, debug } from "./core/debug.js";
import { SCENARIOS, player, startAs } from "./core/player.js";
import { startUpdates } from "./core/update.js";
import { Home } from "./screens/home.js";
import { Main } from "./screens/main.js";
import { Player } from "./screens/player.js";

// A prototype opens full screen at /prototypes/<id>/auto or /manual (a link, a home-screen shortcut, or a button on a real screen later).
// There is no list of them: they are reached from the screens that lead to them.
const routes = [
  { pattern: "/", screen: Home },
  { pattern: "/main", screen: Main },
  { pattern: "/prototypes/:id/:mode", screen: Player, ownDebug: true },
];

const nav = createNav(document.getElementById("layers"), routes);
render(html`<${DebugLayer} nav=${nav} />`, document.getElementById("overlay"));

// "Start from", as in the prototypes' menus: the same two players as on Home, with the chosen one lit
const scenarios = () => debug.set("scenarios", { title: "Start from", items: Object.entries(SCENARIOS).map(([id, s]) => ({ label: s.name, pick: player.scenario === id, run: () => startAs(nav, id) })) });
scenarios();
player.subscribe(scenarios);
startUpdates(nav);

// The launch animation (index.html, styles.css) plays for about 1.2 s from the first paint. Home is already there underneath; when the
// animation has had its time the splash fades out and Home's parts rise in (#app.launched). A slow start only shortens the wait.
const SPLASH_MS = matchMedia("(prefers-reduced-motion: reduce)").matches ? 450 : 1300;
const painted = performance.getEntriesByType("paint").map((e) => e.startTime).filter(Boolean);
const since = painted.length ? Math.min(...painted) : performance.now();   // not painted yet (rare): it plays in full from now
setTimeout(() => {
  document.getElementById("app").classList.add("launched");
  const splash = document.getElementById("splash");
  if (splash) { splash.classList.add("gone"); setTimeout(() => splash.remove(), 450); }
}, Math.max(0, SPLASH_MS - (performance.now() - since)));
