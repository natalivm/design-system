/* Events, from the Figma design (file "test", page "Home · Components and screen", component set "Events/Card" and "Events screen"
   31714:4484, assembled from the designer's frame "new events"): the fox with the
   calendar under the "Exclusive Events" title, and one card a month scrolling under them; the tabs at the bottom (ui/tab-bar.js).
   events.css says how it is sized (Figma pixels, like the Home).

   August is the $4,000 Treasure Trove: its card opens the event's page (screens/trove.js); it counts to the same start as the Home's
   event banner ("event" in core/clock.js). July is the Lucky Draw, with its own countdown; June is coming soon. The mystery box on the
   August card hops now and then; the Lucky Draw tickets jump and flip, land, the x2 pops and a shine runs over them (events.css). When the screen is in place the three cards come up and
   fade in, one after another. */
import { html, useRef } from "../../vendor/htm-preact.js";
import { press, useEntered } from "../ui/kit.js";
import { soon } from "../ui/toast.js";
import { TabBar } from "../ui/tab-bar.js";
import { HeadTitle, ClockIcon } from "../ui/screen-head.js";
import { Countdown, useRemaining, words } from "../core/clock.js";

const A = (f) => "assets/events/" + f;
const T = (f) => "assets/trove/" + f;

// the arrow at the bottom right of a card (Figma "icon_back", turned round)
export const Chevron = ({ style }) => html`<svg class="f" style=${style} viewBox="0 0 80 80" aria-hidden="true"><path d="M27.5 11 60 40 27.5 68.5" fill="none" stroke="#fff" stroke-width="14" stroke-linecap="round" stroke-linejoin="round" /></svg>`;

// the row over a card (Figma "Events/Month row"): the calendar, the month and, on the right, when
function Row({ month, children }) {
  return html`<div class="ev-row">
    <img class="f" style="--x:0;--y:0;--w:76;--h:76" src=${A("calendar.png")} alt="" />
    <h2 class="t" style="--x:86;--y:13;--w:400;--fs:48">${month}</h2>
    ${children}
  </div>`;
}

function August({ onOpen }) {
  const left = useRemaining("event", 60);
  return html`<section class="ev-card enter" style="--i:0">
    <${Row} month="August"><p class="t r tick" style="--x:0;--y:18;--w:1004;--fs:48">Starts in <${Countdown} id="event" /></p><//>
    <button class="hm-btn ev-art aug" aria-label=${`The $4,000 Treasure Trove: get more emeralds, 1000 of 2000. Starts in ${words(left)}.`} onClick=${press(onOpen)}>
      <span class="f ev-box-shadow" style="--x:57;--y:323;--w:277;--h:33"></span>
      <span class="f ev-box" style="--x:30;--y:79.9;--w:315.5;--h:255.7"><img src=${T("box.webp")} alt="" /></span>
      <img class="f ev-shade" style="--x:544.5;--y:52.7;--w:81;--h:41" src=${A("aug-the.svg")} alt="" />
      <img class="f ev-shade" style="--x:425.9;--y:73.1;--w:315;--h:116" src=${A("aug-4000.svg")} alt="" />
      <img class="f" style="--x:764.2;--y:85.7;--w:225;--h:98" src=${A("aug-trove.svg")} alt="" />
      <span class="t c ev-more" style="--x:470;--y:209;--w:450;--fs:48">Get  more emeralds</span>
      <span class="f ev-track" style="--x:477;--y:313.8;--w:420;--h:59.5"></span>
      <span class="f ev-fill" style="--x:477;--y:314;--w:220;--h:59"></span>
      <span class="t c ev-count" style="--x:564.5;--y:317;--w:271;--fs:42">1000 /  2000</span>
      <img class="f" style="--x:411;--y:289;--w:129.5;--h:109" src=${T("emerald.webp")} alt="" />
      <${Chevron} style="--x:925;--y:299;--w:80;--h:80" />
    </button>
  </section>`;
}

function July() {
  const left = useRemaining("july", 60);
  return html`<section class="ev-card enter" style="--i:1">
    <${Row} month="July">
      <${ClockIcon} cls="f" style="--x:729;--y:19;--w:62;--h:62" />
      <p class="t r tick" style="--x:0;--y:18;--w:1004;--fs:48"><${Countdown} id="july" /></p>
    <//>
    <button class="hm-btn ev-art jul" aria-label=${`Lucky Draw: win real rewards, get more tickets, two times. Ends in ${words(left)}.`} onClick=${press(soon("Lucky Draw"))}>
      <img class="f" style="--x:431.3;--y:91.6;--w:500;--h:69" src=${A("jul-title.svg")} alt="" />
      <span class="t c ev-line" style="--x:413;--y:198;--w:533;--fs:48">Win real rewards!</span>
      <span class="t c ev-line" style="--x:407;--y:267;--w:533;--fs:48">Get more tickets</span>
      <span class="f ev-tickets" style="--x:-19;--y:46;--w:426;--h:320"><img src=${A("jul-tickets.webp")} alt="" /><i class="ev-shine"></i></span>
      <span class="f ev-x2" style="--x:142;--y:288;--w:199;--h:91"></span>
      <span class="t c ev-x2-text" style="--x:142;--y:288;--w:199;--fs:60">x2</span>
      <${Chevron} style="--x:925;--y:299;--w:80;--h:80" />
    </button>
  </section>`;
}

function June() {
  return html`<section class="ev-card enter" style="--i:2">
    <${Row} month="Jun"><p class="t r" style="--x:0;--y:18;--w:1004;--fs:48">Coming soon</p><//>
    <div class="ev-art soon">
      <img class="f" style="--x:247;--y:162;--w:85;--h:85" src=${A("hourglass.svg")} alt="" />
      <span class="t mid" style="--x:379;--y:180;--w:376;--h:50;--fs:52">Coming soon...</span>
    </div>
  </section>`;
}

export function Events({ nav }) {
  const root = useRef(null), list = useRef(null);
  const ready = useEntered(root);
  return html`<section class=${"screen ev fig" + (ready ? " go" : "")} ref=${root}>
    <div class="ev-head">
      <img class="f" style="--x:0;--y:0;--w:1074;--h:507" src=${A("header.webp")} alt="" />
      <${HeadTitle} lines=${["Exclusive", "Events"]} at=${[53, 222, 423]} lh=${1.03} />
    </div>
    <div class="ev-scroll" ref=${list}>
      <${August} onOpen=${() => nav.go("/events/trove")} />
      <${July} />
      <${June} />
    </div>
    <${TabBar} nav=${nav} on="events" onTop=${() => list.current && list.current.scrollTo({ top: 0, behavior: "smooth" })} />
  </section>`;
}
