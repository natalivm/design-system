/* What the tops of Events, the Leaderboard, Tasks and the Money Safe share (Figma: "Screen title", "Band" and the clock of "Timer"): the big
   title, the band under the header picture (blue, or the screen's --s-band), and the clock icon. Sized in Figma pixels with --u, as the
   screens are (events.css has their styles).

   The title is real text, not a picture: Baloo 2 at 72, its lines 82 apart as Figma's Line 1 and Line 2, white, with Figma's 5 px outside stroke in black
   and a hard shadow 4 px down in navy/200. The stroke is the text's own outline, painted twice as wide and half hidden under the white
   fill, with the black showing through it (background-clip: text); the shadow is a copy of the text under it. */
import { html } from "../../vendor/htm-preact.js";

/** <HeadTitle lines=${["Exclusive", "Events"]} at=${[53, 288, 309]} />: lines are Figma's Line 1 and Line 2 (Two lines off: one line);
    at is the title's x, y and width in Figma */
export function HeadTitle({ lines, at }) {
  const text = lines.map((l, i) => html`${i ? html`<br />` : ""}${l}`);
  return html`<h1 class="head-title" style=${`--x:${at[0]};--y:${at[1]};--w:${at[2]}`}>
    <span class="sh" aria-hidden="true">${text}</span>
    <span class="tx">${text}</span>
  </h1>`;
}

/** the band under the header: Figma's "TARGET PROGRESS BAR", 1113 x 118 from x -15; it stays still when the screen opens */
export function Band({ children }) {
  return html`<div class="band">${children}</div>`;
}

/** the clock of the timers, in the colour of the text it goes with */
export const ClockIcon = ({ cls = "", style = "" }) => html`<svg class=${"clock " + cls} style=${style} viewBox="0 0 62 62" aria-hidden="true"><path d="M31 7.75c12.84 0 23.25 10.41 23.25 23.25S43.84 54.25 31 54.25 7.75 43.84 7.75 31 18.16 7.75 31 7.75zm0 5.94a3.1 3.1 0 0 0-3.1 3.1V30.7a3.4 3.4 0 0 0 3.41 3.4h8.73a3.1 3.1 0 0 0 0-6.2H34.1V16.79a3.1 3.1 0 0 0-3.1-3.1z" /></svg>`;
