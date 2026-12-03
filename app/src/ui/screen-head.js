/* What the tops of Events and the Leaderboard share (Figma: "Screen title", "Band" and the clock of "Timer"): the big title, the blue band
   under the header picture that slides in when the screen opens, and the clock icon. Sized in Figma pixels with --u, as the screens are
   (events.css has their styles).

   The title is real text, not a picture: Baloo 2, white, with Figma's 5 px outside stroke (a gradient #253db5 to #09e2fa with 20% black
   over it) and a hard shadow 4 px down in #0c23cf. The stroke is the text's own outline, painted twice as wide and half hidden under the
   white fill, with the gradient showing through it (background-clip: text); the shadow is a copy of the text under it. */
import { html } from "../../vendor/htm-preact.js";

/** <HeadTitle lines=${["Exclusive", "Events"]} at=${[53, 222, 423]} lh=${1.03} /> */
export function HeadTitle({ lines, at, lh }) {
  const text = lines.map((l, i) => html`${i ? html`<br />` : ""}${l}`);
  return html`<h1 class="head-title" style=${`--x:${at[0]};--y:${at[1]};--w:${at[2]};--lh:${lh}`}>
    <span class="sh" aria-hidden="true">${text}</span>
    <span class="tx">${text}</span>
  </h1>`;
}

/** the band under the header: Figma's "TARGET PROGRESS BAR", 1113 x 118 from x -15; it slides in from the left once the screen is in */
export function Band({ children }) {
  return html`<div class="band in-left">${children}</div>`;
}

/** the clock of the timers, in the colour of the text it goes with */
export const ClockIcon = ({ cls = "", style = "" }) => html`<svg class=${"clock " + cls} style=${style} viewBox="0 0 62 62" aria-hidden="true"><path d="M31 7.75c12.84 0 23.25 10.41 23.25 23.25S43.84 54.25 31 54.25 7.75 43.84 7.75 31 18.16 7.75 31 7.75zm0 5.94a3.1 3.1 0 0 0-3.1 3.1V30.7a3.4 3.4 0 0 0 3.41 3.4h8.73a3.1 3.1 0 0 0 0-6.2H34.1V16.79a3.1 3.1 0 0 0-3.1-3.1z" /></svg>`;
