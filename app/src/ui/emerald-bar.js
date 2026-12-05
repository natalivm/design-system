/* The event's emerald progress bar (Figma "Trove/Emerald bar"): the emerald, the Trove's bar (Track and Fill, in the Trove's colours) and
   the count. One component for the Home event banner (home-cards.js) and the Events August card (events.js), as in Figma; the styles are
   .emb in trove.css. x, y: where its top left sits, in Figma pixels of the picture it is on (--u is the screen's). */
import { html } from "../../vendor/htm-preact.js";

export function EmeraldBar({ x, y }) {
  return html`<span class="emb" style=${`--x:${x};--y:${y}`} aria-hidden="true">
    <span class="f emb-track" style="--x:66;--y:24.8;--w:420;--h:59.5"></span>
    <span class="f emb-fill" style="--x:66;--y:25;--w:220;--h:59"></span>
    <span class="t c emb-count" style="--x:153.4;--y:28;--w:271;--fs:42">1000 /  2000</span>
    <img class="f" style="--x:0;--y:0;--w:129.5;--h:109" src="assets/trove/emerald.webp" alt="" />
  </span>`;
}
