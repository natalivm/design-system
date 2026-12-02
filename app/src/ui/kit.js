/* The small pieces every screen reuses. Real screens from Figma should build on tokens.css and add their components here (or beside the
   screen that owns them) as they are needed. */
import { html } from "../../vendor/htm-preact.js";
import { tick } from "../core/platform.js";

export const Chevron = () => html`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>`;
export const BackIcon = () => html`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>`;
export const PlayIcon = () => html`<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M3 1.6v10.8a.7.7 0 0 0 1.06.6l9-5.4a.7.7 0 0 0 0-1.2l-9-5.4A.7.7 0 0 0 3 1.6z" /></svg>`;

// a button that ticks under the finger (on a phone that can)
export const press = (fn) => (e) => { tick(); fn(e); };

// the bar at the top of a screen that scrolls: the way back, and a title
export function NavBar({ title, nav }) {
  return html`<header class="navbar">
    <button class="disc" aria-label="Back" onClick=${press(() => nav.back())}><${BackIcon} /></button>
    <h1>${title}</h1>
  </header>`;
}
