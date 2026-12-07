/* Events, from the Figma design (file "test", page "Home · Components and screen", component set "Events/Card" and "Events screen"
   31714:4484, assembled from the designer's frame "new events"): the fox with the
   calendar under the "Exclusive Events" title, and one card a month scrolling under them; the tabs at the bottom (ui/tab-bar.js).
   events.css says how it is sized (Figma pixels, like the Home).

   August is the $4,000 Treasure Trove, drawn with the Home event banner's pictures and emerald bar: its card opens the event's page
   (screens/trove.js); its title's timer counts to the same end as the banner's ("event" in core/clock.js), and once the player has
   qualified it says "Hurry up! Event is on!" with their share and the sack of money. July is the Lucky Draw, with its own countdown; June is coming soon. The mystery box on the
   August card hops now and then while the event runs (still once it has ended); the Lucky Draw tickets jump and flip, land, the x2 pops and a shine runs over them (events.css). When the screen is in place the three cards come up and
   fade in, one after another. */
import { html, useRef } from "../../vendor/htm-preact.js";
import { press, useEntered } from "../ui/kit.js";
import { soon } from "../ui/toast.js";
import { TabBar } from "../ui/tab-bar.js";
import { HeadTitle, ClockIcon } from "../ui/screen-head.js";
import { Countdown, useRemaining, words } from "../core/clock.js";
import { EmeraldBar } from "../ui/emerald-bar.js";
import { TroveTitle } from "../ui/trove-title.js";
import { trove, barOf, GOAL, shareOf, cents as centsOf } from "../core/trove.js";
import { useStore } from "../core/store.js";

const A = (f) => "assets/events/" + f;
const H = (f) => "assets/home/" + f;

const noop = () => {};

/** the row over a card (Figma "Events/Month row"): the calendar, the month and, on the right, when (words, or words and a countdown);
    clock (Figma "Clock") puts the clock before a time that counts, tick keeps its digits still as they change */
export function MonthRow({ month = "August", when = "Starts in 22:30:00", clock = false, tick = false }) {
  return html`<div class="ev-row">
    <img class="f" style="--x:0;--y:0;--w:76;--h:76" src=${A("calendar.png")} alt="" />
    <h2 class="t" style="--x:86;--y:13;--w:400;--fs:48">${month}</h2>
    ${clock && html`<${ClockIcon} cls="f" style="--x:729;--y:19;--w:62;--h:62" />`}
    <p class=${"t r" + (tick ? " tick" : "")} style="--x:0;--y:18;--w:1004;--fs:48">${when}</p>
  </div>`;
}

/* August (Figma "Events/Card", Month = August, State = Qualifying or Qualified): before 2000 emeralds "Qualification ongoing", the
   event's title with its timer, the mystery box (it hops as on the banner: .box-hop, trove.css; still once the event has ended, its result
   up or dealt with), the emerald bar and "Get more emeralds";
   once qualified "Hurry up! Event is on!", "Grow your share" with the share and its timer, the sack of money and the bar full with the
   emeralds alone. state: "Qualifying" or "Qualified", from the event (core/trove.js) unless given (the Storybook) */
function August({ i, onOpen, state }) {
  const left = useRemaining("event", 60);
  useStore(trove);
  const s = trove.state, bar = barOf();   // the player's emeralds while the event is live for them, as on the Home's banner
  const qualified = (state || (s.mine >= GOAL ? "Qualified" : "Qualifying")) === "Qualified";
  const still = !state && s.phase !== "on";   // the event has ended: the box does not hop
  const [cents, more] = state ? ["$0.02", "678"] : centsOf(shareOf(s));   // the Storybook: Figma's
  const count = state ? (qualified ? "2750" : "0 /  2000") : bar.count, done = state ? (qualified ? 1 : 0) : bar.done;
  // the Home event banner's forest, the title (TroveTitle, ui/trove-title.js, with its timer) and the emerald bar (ui/emerald-bar.js),
  // laid out in the card's 1038 x 415
  return html`<section class="ev-card enter" style=${`--i:${i}`}>
    <${MonthRow} month="August" when=${qualified ? "Hurry up! Event is on!" : "Qualification ongoing"} />
    <button class="hm-btn ev-art aug" aria-label=${`The $4,000 Treasure Trove: ${qualified ? `grow your share, now ${cents}${more.slice(0, 3)}` : "win the $4,000 prize"}, get more emeralds, ${state ? count : bar.said}. Ends in ${words(left)}.`} onClick=${press(onOpen)}>
      <img class="f" style="--x:0;--y:-71.5;--w:1038;--h:531.56" src=${H("banner-bg.webp")} alt="" />
      <${TroveTitle} x=${98} y=${36.5} show=${qualified ? "Share" : "Prize"} cents=${cents} more=${more.slice(0, 3)} time=${html`<${Countdown} id="event" />`} />
      ${qualified ? html`<img class="f" style="--x:608;--y:-0.5;--w:288;--h:358" src="assets/trove/sack.webp" alt="" />`
        : html`<span class=${"f box-hop" + (still ? " still" : "")} style="--x:604;--y:61.5;--w:304.94;--h:277"><img src=${H("banner-box.webp")} alt="" /></span>`}
      <${EmeraldBar} x=${485} y=${293.5} count=${count} done=${done} />
      <span class="t bold" style="--x:106;--y:326.5;--w:335;--fs:36">Get more emeralds</span>
    </button>
  </section>`;
}

function July({ i }) {
  const left = useRemaining("july", 60);
  return html`<section class="ev-card enter" style=${`--i:${i}`}>
    <${MonthRow} month="July" when=${html`<${Countdown} id="july" />`} clock tick />
    <button class="hm-btn ev-art jul" aria-label=${`Lucky Draw: win real rewards, get more tickets, two times. Ends in ${words(left)}.`} onClick=${press(soon("Lucky Draw"))}>
      <span class="t c" style="--x:407;--y:72;--w:533;--fs:48">Win real rewards!</span>
      <img class="f" style="--x:427.8;--y:150.9;--w:523.4;--h:91.8" src=${A("jul-title.webp")} alt="" />
      <span class="f ev-tickets" style="--x:-19;--y:46;--w:426;--h:320"><img src=${A("jul-tickets.webp")} alt="" /><i class="ev-shine"></i></span>
      <span class="f ev-x2" style="--x:142;--y:288;--w:199;--h:91"></span>
      <span class="t c ev-x2-text" style="--x:142;--y:288;--w:199;--fs:60">x2</span>
      <span class="f ev-pill" style="--x:446;--y:272;--w:494;--h:104"></span>
      <span class="t c bold" style="--x:497;--y:288;--w:391;--fs:48">Get more tickets</span>
    </button>
  </section>`;
}

function June({ i }) {
  return html`<section class="ev-card enter" style=${`--i:${i}`}>
    <${MonthRow} month="Jun" when="Coming soon" />
    <div class="ev-art soon">
      <img class="f" style="--x:247;--y:162;--w:85;--h:85" src=${A("hourglass.svg")} alt="" />
      <span class="t mid" style="--x:379;--y:180;--w:376;--h:50;--fs:48">Coming soon...</span>
    </div>
  </section>`;
}

/** a month's card (Figma "Events/Card", Month = August, July or June; State = Qualifying or Qualified, August's): its row and its
    picture. i is its place in the entrance (60 ms apart); onOpen is what August's card does (the Treasure Trove); state: August's, when
    not the event's own */
const MONTH = { August, July, June };
export const EventCard = ({ month = "August", state, i = 0, onOpen = noop }) => html`<${MONTH[month]} i=${i} onOpen=${onOpen} state=${state} />`;

export function Events({ nav }) {
  const root = useRef(null), list = useRef(null);
  const ready = useEntered(root);
  return html`<section class=${"screen ev fig" + (ready ? " go" : "")} ref=${root}>
    <div class="ev-head">
      <img class="f" style="--x:0;--y:0;--w:1074;--h:507" src=${A("header.webp")} alt="" />
      <${HeadTitle} lines=${["Exclusive", "Events"]} at=${[53, 288, 309]} />
    </div>
    <div class="ev-scroll" ref=${list}>
      <${EventCard} month="August" i=${0} onOpen=${() => nav.go(trove.state.phase === "ended" ? "/events/trove/rewards" : "/events/trove")} />
      <${EventCard} month="July" i=${1} />
      <${EventCard} month="June" i=${2} />
    </div>
    <${TabBar} nav=${nav} on="events" onTop=${() => list.current && list.current.scrollTo({ top: 0, behavior: "smooth" })} />
  </section>`;
}
