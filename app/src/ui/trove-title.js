/* The event's title (Figma "Trove/Title"): "Win the $4,000 Prize" on Baloo (drawn with Baloo 2 ExtraBold, yellow/100 over a navy/600
   outline) and, with Timer on, the clock and the time left beside Prize, on Prize's baseline. One component for the Home event banner
   (home-cards.js), the Events August card (events.js, Timer off) and the Treasure Trove's header (trove.js), as in Figma, so the three
   cannot drift apart; the styles are .trt in trove.css. x, y: where its top left sits, in Figma pixels of the picture it is on (--u is
   the screen's). */
import { html } from "../../vendor/htm-preact.js";
import { ClockIcon } from "./screen-head.js";

/** amount: the prize (Figma "Amount"); timer: the clock and the time (Figma "Timer"); time: words, or a countdown (Figma "Time");
    ends: the time left in words, for a screen reader, when the title is not inside a button that says it already */
export function TroveTitle({ x = 0, y = 0, amount = "$4,000", timer = true, time = "04:15:25", ends = "" }) {
  return html`<span class="trt" style=${`--x:${x};--y:${y}`}>
    <span class="t prize" style="--x:0;--y:0;--fs:60">Win the</span>
    <span class="t prize" style="--x:0;--y:55.2;--fs:100">${amount}</span>
    <span class="t prize" style="--x:0;--y:174.9;--fs:60">Prize</span>
    ${timer && html`<span class="f" style="--x:183;--y:206;--w:212;--h:45" role=${ends ? "timer" : null} aria-label=${ends ? `Ends in ${ends}` : null}>
      <${ClockIcon} cls="f" style="--x:0;--y:0;--w:45;--h:45" />
      <span class="t tick" style="--x:55;--y:0;--fs:36" aria-hidden=${ends ? "true" : null}>${time}</span>
    </span>`}
  </span>`;
}
