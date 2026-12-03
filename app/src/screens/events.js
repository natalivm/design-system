/* Events, from the Figma design (file "test", page "Home · Components and screen", frame "events" 31658:115411): the fox with the
   calendar under the "Exclusive Events" title, the band, and one card a month scrolling under them; the tabs at the bottom (ui/tab-bar.js).
   events.css says how it is sized (Figma pixels, like the Home).

   August is the Home's event banner itself (home-cards.js, Banner): a change to the banner shows here too. It counts to the same start as
   the Home's ("event" in core/clock.js), July runs its own countdown, June is coming soon. A card says what is coming next until its event
   is built. When the screen is in place the three cards come up and fade in, one after another (events.css); the band stays still. */
import { html, useRef } from "../../vendor/htm-preact.js";
import { press, useEntered } from "../ui/kit.js";
import { soon } from "../ui/toast.js";
import { TabBar } from "../ui/tab-bar.js";
import { HeadTitle, Band, ClockIcon } from "../ui/screen-head.js";
import { Countdown, useRemaining, words } from "../core/clock.js";
import { Banner } from "./home-cards.js";

const A = (f) => "assets/events/" + f;

// the row over a card (Figma "Events/Month row"): the calendar, the month and, on the right, when
function Row({ month, children }) {
  return html`<div class="ev-row">
    <img class="f" style="--x:0;--y:0;--w:76;--h:76" src=${A("calendar.png")} alt="" />
    <h2 class="t" style="--x:86;--y:13;--w:400;--fs:48">${month}</h2>
    ${children}
  </div>`;
}

function August() {
  return html`<section class="ev-card enter" style="--i:0">
    <${Row} month="August"><p class="t r tick" style="--x:0;--y:18;--w:1004;--fs:48">Starts in <${Countdown} id="event" /></p><//>
    <${Banner} plain onOpen=${soon("The $4,000 Treasure Trove")} />
  </section>`;
}

function July() {
  const left = useRemaining("july", 60);
  return html`<section class="ev-card enter" style="--i:1">
    <${Row} month="July">
      <${ClockIcon} cls="f" style="--x:729;--y:19;--w:62;--h:62" />
      <p class="t r tick" style="--x:0;--y:18;--w:1004;--fs:48"><${Countdown} id="july" /></p>
    <//>
    <button class="hm-btn ev-art" aria-label=${`Lucky Draw: win real rewards. Ends in ${words(left)}.`} onClick=${press(soon("Lucky Draw"))}>
      <img class="fill" src=${A("card-july.webp")} alt="" />
      <span class="ev-bar"></span>
      <span class="t c ev-bar-text" style="--x:4;--y:304;--w:533;--fs:52">Win real rewards!</span>
      <img class="f" style="--x:481;--y:22;--w:496;--h:372" src=${A("card-july-tickets.webp")} alt="" />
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
      <img class="f" style="--x:0;--y:0;--w:1074;--h:434" src=${A("header.webp")} alt="" />
      <${HeadTitle} lines=${["Exclusive", "Events"]} at=${[53, 222, 423]} lh=${1.03} />
      <${Band}><p class="t c" style="--x:290;--y:16;--w:533;--fs:52">Win real rewards</p><//>
    </div>
    <div class="ev-scroll" ref=${list}>
      <${August} />
      <${July} />
      <${June} />
    </div>
    <${TabBar} nav=${nav} on="events" onTop=${() => list.current && list.current.scrollTo({ top: 0, behavior: "smooth" })} />
  </section>`;
}
