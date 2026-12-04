/* The $4,000 Treasure Trove, the event's first page, from the Figma design (file "test", page "Home · Components and screen", frame
   "treasure trove" 31699:119856). It opens from the August card on Events; back is Events.

   At the top, over everything, the forest with the pot of gold and the title (one picture), the event's countdown in a green pill and
   "Your Emeralds" with the bar. Under them, the Emerald Box: what to do, the mystery box, how many are open, and "Open ?" with the video
   mark. trove.css says how it is sized (Figma pixels, 1080 wide). When the page is in place the box drops in and bounces (trove.css); the
   top stays still. Opening the box is not built yet. */
import { html, useRef } from "../../vendor/htm-preact.js";
import { press, useEntered } from "../ui/kit.js";
import { soon } from "../ui/toast.js";
import { ClockIcon } from "../ui/screen-head.js";
import { Countdown, useRemaining, words } from "../core/clock.js";

const A = (f) => "assets/trove/" + f;

export function Trove() {
  const root = useRef(null);
  const ready = useEntered(root);
  const left = useRemaining("event", 60);
  return html`<section class=${"screen fig tt" + (ready ? " go" : "")} ref=${root} aria-label="The $4,000 Treasure Trove">
    <div class="tt-body">
      <div class="tt-page">
        <img class="f" style="--x:29;--y:947;--w:1022;--h:933" src=${A("glow.svg")} alt="" />
        <h2 class="t c tt-h" style="--x:365;--y:829;--w:398;--fs:62">Emerald Box</h2>
        <p class="t c tt-p" style="--x:71;--y:956;--w:939;--fs:48">Open the box to collect your emeralds that you need to enter the draw</p>
        <span class="f tt-shadow" style="--x:224;--y:1599;--w:632;--h:59"></span>
        <img class="f tt-box" style="--x:234;--y:1162;--w:612;--h:496" src=${A("box.webp")} alt="A mystery box" />
        <p class="t r tt-n" style="--x:0;--y:1680;--w:586;--fs:60" aria-label="0 of 2 boxes open">0/2</p>
        <button class="hm-btn f tt-open" style="--x:141;--y:1876;--w:817;--h:184" aria-label="Open the box: watch a video" onClick=${press(soon("Open the Emerald Box"))}>
          <span class="t c" style="--x:0;--y:67;--w:817;--fs:62">Open ?</span>
          <img class="f" style="--x:638.3;--y:59.3;--w:99.4;--h:71.1" src=${A("video.svg")} alt="" />
        </button>
      </div>
    </div>
    <div class="tt-head">
      <img class="f" style="--x:0;--y:0;--w:1080;--h:550" src=${A("banner.webp")} alt="The $4,000 Treasure Trove" />
      <img class="f" style="--x:0;--y:489.7;--w:1080;--h:255.8" src=${A("info-bg.svg")} alt="" />
      <img class="f" style="--x:-10;--y:699;--w:116;--h:52" src=${A("leaves-1.svg")} alt="" />
      <img class="f" style="--x:977;--y:683;--w:114.1;--h:84.6" src=${A("leaves-2.svg")} alt="" />
      <div class="f tt-timer" style="--x:116;--y:402;--w:321;--h:87" role="timer" aria-label=${`Ends in ${words(left)}`}>
        <${ClockIcon} cls="f" style="--x:14.7;--y:12.6;--w:61.3;--h:61.3" />
        <span class="t tick" style="--x:90.7;--y:12.6;--fs:49.07" aria-hidden="true"><${Countdown} id="event" /></span>
      </div>
      <p class="t c tt-h" style="--x:0;--y:559;--w:1081;--fs:52">Your Emeralds</p>
      <span class="f tt-track" style="--x:157;--y:641;--w:767;--h:62.9"></span>
      <span class="f tt-fill" style="--x:184;--y:641;--w:375;--h:62.9"></span>
      <span class="t c tt-count" style="--x:414;--y:647.7;--w:253.9;--fs:40" aria-label="1000 of 2000 emeralds">1000 /  2000</span>
      <img class="f" style="--x:80;--y:602;--w:164;--h:138" src=${A("emerald.webp")} alt="" />
    </div>
  </section>`;
}
