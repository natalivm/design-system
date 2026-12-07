/* The tabs at the bottom of the Home, Events, the Leaderboard and the Profile (Figma: the "Tab bar" component). It is one bar for the four:
   the same sizes everywhere (home.css, .hm-tabs), so the debug "i" sits above it on each, and the tab of the screen you are on is blue.

   The four are one stack: Events, the Leaderboard and the Profile open over the Home, so the phone's back goes to the Home from any. From
   the Home a tab slides its screen in; between the other three a tab swaps the screen in place; Home goes back. The tab of the screen you
   are on takes its list to the top. A tab with no screen yet (no path) would say it is coming next. */
import { html } from "../../vendor/htm-preact.js";
import { press } from "./kit.js";
import { soon } from "./toast.js";

const A = (f) => "assets/home/" + f;

// the four tabs; the icon of each is placed as the design has it (x, y, w, h in the tab's own box), and drawn in the tab's colour
const TABS = [
  { id: "home", path: "/", label: "Home", icon: "tab-home.svg", at: [11.52, 11.52, 69.12, 69.12] },
  { id: "events", path: "/events", label: "Events", icon: "tab-events.svg", at: [4.68, -4.28, 84, 92] },
  { id: "leaders", path: "/leaders", label: "Leaderboard", icon: "tab-leaders.svg", at: [11.64, 17.28, 69.12, 69.12] },
  { id: "profile", path: "/profile", label: "Profile", icon: "tab-profile.svg", at: [11.52, 11.52, 69.12, 69.12] },
];

const box = ([x, y, w, h]) => `left:calc(${x} * var(--u));top:calc(${y} * var(--u));width:calc(${w} * var(--u));height:calc(${h} * var(--u))`;

/** <TabBar nav on="events" onTop=${() => list.scrollTo(...)} /> */
export function TabBar({ nav, on, onTop }) {
  const open = (t) => {
    if (t.id === on) { if (onTop) onTop(); return; }
    if (!t.path) { soon(t.label)(); return; }
    if (t.path === "/") nav.back();
    else if (on === "home") nav.go(t.path);
    else nav.replace(t.path);
  };
  return html`<nav class="hm-tabs" aria-label="Main">
    ${TABS.map((t) => html`<button class=${"hm-btn tab" + (t.id === on ? " on" : "")} key=${t.id} aria-current=${t.id === on ? "page" : null} onClick=${press(() => open(t))}>
      <i style=${`${box(t.at)};-webkit-mask-image:url(${A(t.icon)});mask-image:url(${A(t.icon)})`}></i>
      <span>${t.label}</span>
    </button>`)}
  </nav>`;
}
