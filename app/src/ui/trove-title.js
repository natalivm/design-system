/* The event's title (Figma "Trove/Title", Show = Prize or Share): "Win the $4,000 Prize" on Baloo (drawn with Baloo 2 ExtraBold, yellow/100
   over a navy/600 outline) and, with Timer on, the clock and the time left beside Prize, on Prize's baseline; once the player has
   qualified (Show = Share, on the Events August card), "Grow your share" and the share in dollars, its cents big and three decimals
   after them small, the timer under it. One component for the Home event banner
   (home-cards.js), the Events August card (events.js, Timer off) and the Treasure Trove's header (trove.js), as in Figma, so the three
   cannot drift apart; the styles are .trt in trove.css. x, y: where its top left sits, in Figma pixels of the picture it is on (--u is
   the screen's). */
import { html } from "../../vendor/htm-preact.js";
import { ClockIcon } from "./screen-head.js";

/** show: "Prize" or "Share" (Figma Show); amount: the prize (Figma "Amount"); cents, more: the share, its cents and the decimals after
    them (Figma "Cents" and "More"); timer: the clock and the time (Figma "Timer"); time: words, or a countdown (Figma "Time"); ends: the
    time left in words, for a screen reader, when the title is not inside a button that says it already */
export function TroveTitle({ x = 0, y = 0, show = "Prize", amount = "$4,000", cents = "$0.02", more = "678", timer = true, time = "04:15:25", ends = "" }) {
  const share = show === "Share";
  return html`<span class="trt" style=${`--x:${x};--y:${y}`}>
    ${share ? html`
      <span class="t prize" style="--x:0;--y:1;--fs:60">Grow your share</span>
      <span class="t trt-share" style="--x:0;--y:55" aria-label=${"Your share: " + cents + more}><span class="prize" style="--fs:100">${cents}</span><span class="prize" style="--fs:60">${more}</span></span>`
    : html`
      <span class="t prize" style="--x:0;--y:0;--fs:60">Win the</span>
      <span class="t prize" style="--x:0;--y:55.2;--fs:100">${amount}</span>
      <span class="t prize" style="--x:0;--y:174.9;--fs:60">Prize</span>`}
    ${timer && html`<span class="f" style=${`--x:${share ? 58 : 183};--y:206;--w:212;--h:45`} role=${ends ? "timer" : null} aria-label=${ends ? `Ends in ${ends}` : null}>
      <${ClockIcon} cls="f" style="--x:0;--y:0;--w:45;--h:45" />
      <span class="t tick" style="--x:55;--y:0;--fs:36" aria-hidden=${ends ? "true" : null}>${time}</span>
    </span>`}
  </span>`;
}
