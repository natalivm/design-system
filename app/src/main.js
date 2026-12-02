/* The app starts here: the screens and their routes, the debug dashboard on top, and the updates. To add a screen: write it in screens/,
   add a route here, and link to it with nav.go("/path"). A route with ownDebug: true has its own debug menu (a prototype in a frame),
   so the app's "i" is not drawn over it. */
import { html, render } from "../vendor/htm-preact.js";
import { createNav } from "./core/nav.js";
import { DebugLayer } from "./core/debug.js";
import { startUpdates } from "./core/update.js";
import { Home } from "./screens/home.js";
import { Prototypes } from "./screens/prototypes.js";
import { Player } from "./screens/player.js";

const routes = [
  { pattern: "/", screen: Home },
  { pattern: "/prototypes", screen: Prototypes },
  { pattern: "/prototypes/:id/:mode", screen: Player, ownDebug: true },
];

const nav = createNav(document.getElementById("layers"), routes);
render(html`<${DebugLayer} nav=${nav} />`, document.getElementById("overlay"));
startUpdates(nav);

const splash = document.getElementById("splash");
if (splash) { splash.classList.add("gone"); setTimeout(() => splash.remove(), 300); }
