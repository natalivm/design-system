/* The event's emerald progress bar (Figma "Trove/Emerald bar"): the emerald, the Trove's bar (TroveBar: Figma "Trove/Progress bar", its
   Track and Fill in the Trove's colours, .tt-track and .tt-fill in trove.css, the parts of Trove/Progress bar) and the count. One component for the Home event banner (home-cards.js), the Events August card (events.js) and the Trove's header (trove.js), as in Figma; the styles are
   .emb in trove.css. Its emerald sparkles (ui/sparkle.js). x, y: where its top left sits, in Figma pixels of the picture it is on (--u is
   the screen's). */
import { html } from "../../vendor/htm-preact.js";
import { Sparkles, GLINTS } from "./sparkle.js";

/** a part of the Trove's bar (Figma "Trove/Progress bar", Part = Track or Fill): the Track at full length, the Fill as long as the count */
export const TroveBar = ({ part = "Track", x = 0, y = 0, w, h }) => html`<span class=${"f tt-" + part.toLowerCase()} style=${`--x:${x};--y:${y};--w:${w};--h:${h}`}></span>`;

/** count: the words on the bar (Figma "Count", from "0 /  2000"); done: how much of the bar is full, 0 to 1 (Figma's Fill, off at 0
    emeralds, on as long as the count) */
export function EmeraldBar({ x, y, count = "0 /  2000", done = 0 }) {
  return html`<span class="emb" style=${`--x:${x};--y:${y}`} aria-hidden="true">
    <${TroveBar} part="Track" x=${66} y=${24.8} w=${420} h=${59.5} />
    <${TroveBar} part="Fill" x=${66} y=${25} w=${Math.round(420 * Math.max(0, Math.min(1, done)) * 10) / 10} h=${59} />
    <span class="t c emb-count" style="--x:153.4;--y:26;--w:271;--fs:42">${count}</span>
    <img class="f" style="--x:0;--y:0;--w:129.5;--h:109" src="assets/trove/emerald.webp" alt="" />
    <${Sparkles} x=${0} y=${0} w=${129.5} h=${109} at=${GLINTS.emerald} />
  </span>`;
}
