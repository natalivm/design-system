/* The $4,000 Treasure Trove, the event's first page, from the Figma design (file "test", page "Home · Components and screen", section
   "Events, Treasure Trove, Tasks and Money Safe components": Trove/Header, Trove/Emerald Box, Trove/Boost, Trove/Game card, Trove/See previous
   rewards; screens "Treasure Trove screen" 31712:2758 and "- full length" 31712:2567, from the designer's frame "treasure trove"). It opens from the Home's event banner and from the August card on Events; Back, in the top-left corner, is where it came from.

   At the top, over everything, the forest with the pot of gold and the title (one picture), the event's countdown in a light pill and
   "Your Emeralds" with the bar. Under them the page scrolls: the Emerald Box (the mystery box, how many are open, what it is and Open with
   the video mark), "Play games to get more emeralds" over the green band of the $4000 and the crystal ball, then Browse Games: the Home's
   games (home-cards.js) in their emerald version, a dark bar at the foot with 3, 2 or 1 emeralds for how fast the game earns. Last,
   "See previous rewards". trove.css says how it is sized (Figma pixels, 1080 wide). When the page is in place the box drops in and
   bounces, then rattles and hops with a glow every few seconds (trove.css); the top stays still. Opening the box, the games and the previous rewards are not built yet.

   Each Figma component is a part here, drawn in its own frame of its Figma size and placed on the page where the screen has it (x, y), so
   the Storybook shows the same code: Header, EmeraldBox, Boost, GameCard, PreviousRewards, and the bar (TroveBar, ui/emerald-bar.js). */
import { html, useRef } from "../../vendor/htm-preact.js";
import { press, useEntered, BackButton } from "../ui/kit.js";
import { soon } from "../ui/toast.js";
import { ClockIcon } from "../ui/screen-head.js";
import { TroveBar } from "../ui/emerald-bar.js";
import { Countdown, useRemaining, words } from "../core/clock.js";
import { GAMES } from "./home-cards.js";

const A = (f) => "assets/trove/" + f;
const noop = () => {};
const frame = (x, y, w, h) => `--x:${x};--y:${y};--w:${w};--h:${h}`;

/** the top, over everything (Figma "Trove/Header", 1080 x 768): the forest with the pot of gold and the title (one picture), the event's
    countdown in a light pill (time: words, or a countdown; ends: the time left in words, for a screen reader), "Your Emeralds" and the
    bar (count, and fill: the Fill's width of the Track's 767) */
export function Header({ time = "22:15:22", ends = "", count = "1000 /  2000", fill = 375 }) {
  return html`<div class="tt-head">
    <img class="f" style="--x:0;--y:0;--w:1080;--h:550" src=${A("banner.webp")} alt="The $4,000 Treasure Trove" />
    <img class="f" style="--x:0;--y:489.7;--w:1080;--h:255.8" src=${A("info-bg.svg")} alt="" />
    <img class="f" style="--x:-10;--y:699;--w:116;--h:52" src=${A("leaves-1.svg")} alt="" />
    <img class="f" style="--x:977;--y:683;--w:114.1;--h:84.6" src=${A("leaves-2.svg")} alt="" />
    <div class="f tt-timer" style="--x:116;--y:402;--w:321;--h:87" role="timer" aria-label=${ends ? `Ends in ${ends}` : null}>
      <${ClockIcon} cls="f" style="--x:14.7;--y:12.6;--w:61.3;--h:61.3" />
      <span class="t tick" style="--x:90.7;--y:12.6;--fs:48" aria-hidden=${ends ? "true" : null}>${time}</span>
    </div>
    <p class="t c" style="--x:0;--y:559;--w:1081;--fs:52">Your Emeralds</p>
    <${TroveBar} part="Track" x=${157} y=${641} w=${767} h=${62.9} />
    <${TroveBar} part="Fill" x=${184} y=${641} w=${fill} h=${62.9} />
    <span class="t c tt-count" style="--x:405.5;--y:647.7;--w:271;--fs:36" aria-label=${count.replace(/\s*\/\s*/, " of ") + " emeralds"}>${count}</span>
    <img class="f" style="--x:80;--y:602;--w:164;--h:138" src=${A("emerald.webp")} alt="" />
  </div>`;
}

/** the Emerald Box (Figma "Trove/Emerald Box", 1080 x 500): the mystery box and its shadow, how many are open, what it is, and Open with
    the video mark. On the page (.go) it drops in and bounces, then rattles and hops every few seconds (trove.css) */
export function EmeraldBox({ opened = "0/2", x = 0, y = 0, onOpen = noop }) {
  return html`<div class="f" style=${frame(x, y, 1080, 500)}>
    <span class="f tt-shadow" style="--x:36;--y:323;--w:376;--h:35"></span>
    <img class="f tt-box" style="--x:20;--y:22;--w:415;--h:336" src=${A("box.webp")} alt="A mystery box" />
    <p class="t r tt-n" style="--x:0;--y:394;--w:278;--fs:60" aria-label=${opened.replace("/", " of ") + " boxes open"}>${opened}</p>
    <h2 class="t c tt-title" style="--x:531;--y:6;--w:408;--fs:72">Emerald Box</h2>
    <p class="t c tt-p" style="--x:473;--y:124;--w:515;--fs:36">Open the box to collect your emeralds that you need to enter the draw</p>
    <button class="hm-btn f tt-open" style="--x:515;--y:326;--w:431;--h:106" aria-label="Open the box: watch a video" onClick=${press(onOpen)}>
      <span class="t" style="--x:147;--y:21;--fs:48">Open</span>
      <img class="f" style="--x:331;--y:34;--w:59;--h:42" src=${A("video.svg")} alt="" />
    </button>
  </div>`;
}

/** "Play games to get more emeralds" over the green band of the $4000 and the crystal ball (Figma "Trove/Boost", 1080 x 459) */
export const Boost = ({ x = 0, y = 0 }) => html`<div class="f" style=${frame(x, y, 1080, 459)}>
  <p class="t c tt-more" style="--x:89;--y:22;--w:902;--fs:48">Play games to get more emeralds</p>
  <div class="f tt-boost" style="--x:0;--y:110;--w:1080;--h:349">
    <p class="t c" style="--x:56;--y:90;--w:603;--fs:36">The more you earn, the bigger your share of the $4000.</p>
    <img class="f" style="--x:729;--y:31;--w:282;--h:288" src=${A("crystal.webp")} alt="" />
  </div>
</div>`;

/* how fast a game earns, in emeralds (Figma "Component 6": three gems overlapping, or two) and in words; x is where the words start */
const SPEED = {
  hyper: { gems: 3, words: "Hyper Earning Speed", x: 273 },
  fast: { gems: 2, words: "Fast", x: 208 },
  slow: { gems: 1, words: "Slow", x: 131 },
};

/** a game (Figma "Trove/Game card", Speed = Hyper, Fast or Slow; Logo puts the game's logo on its picture): the Home's picture (art, the
    game-N of GAMES in home-cards.js) and the dark bar at the foot with 3, 2 or 1 emeralds and the speed */
export function GameCard({ name = "Domino Legends", art = 1, speed = "hyper", logo = false, x = 0, y = 0, onOpen = noop }) {
  const s = SPEED[speed];
  return html`<button class="hm-btn f tt-game" style=${frame(x, y, 1006, 506)} aria-label=${`${name}. ${s.words}: ${s.gems} emerald${s.gems > 1 ? "s" : ""}.`} onClick=${press(() => onOpen(name))}>
    <img class="fill" src=${"assets/home/" + `game-${art}.webp`} alt="" />
    ${logo && html`<img class="f" style="--x:18.4;--y:30;--w:402;--h:266.5" src="assets/home/logo-bsp.webp" alt="" />`}
    <span class="tt-bar"></span>
    ${Array.from({ length: s.gems }, (_, k) => html`<img class="f" style=${`--x:${18 + 77 * k};--y:409.5;--w:90;--h:90`} src=${A("gem.webp")} alt="" />`)}
    <span class="t" style=${`--x:${s.x};--y:415;--fs:52`}>${s.words}</span>
  </button>`;
}

/** See previous rewards (Figma "Trove/See previous rewards", 784 x 194, its pill 153 tall 20 down): the chest tipped a little, the words
    and an arrow. x, y: where the pill sits */
export const PreviousRewards = ({ x = 0, y = 0, onOpen = noop }) => html`<button class="hm-btn f tt-prev" style=${frame(x, y, 784, 153)} onClick=${press(onOpen)}>
  <span class="f tt-prev-pic" style="--x:52.5;--y:20.4;--w:111.8;--h:111.8"><img src=${A("rewards.webp")} alt="" /></span>
  <span class="t c" style="--x:0;--y:47;--w:831;--fs:36">See previous rewards</span>
  <img class="f" style="--x:687.6;--y:54.9;--w:44;--h:44.2" src=${A("arrow.svg")} alt="" />
</button>`;

const CARD_TOP = 1971, CARD_STEP = 580;   // the first card, and one card to the next (506 tall, 74 apart)
const END = CARD_TOP + CARD_STEP * (GAMES.length - 1) + 506;   // the foot of the last card

export function Trove({ nav }) {
  const root = useRef(null);
  const ready = useEntered(root);
  const left = useRemaining("event", 60);
  const play = (name) => soon(name)();
  return html`<section class=${"screen fig tt" + (ready ? " go" : "")} ref=${root} aria-label="The $4,000 Treasure Trove">
    <div class="tt-body">
      <div class="tt-page" style=${`--end:${END + 73 + 194 + 90}`}>
        <${EmeraldBox} y=${830} onOpen=${soon("Open the Emerald Box")} />
        <${Boost} y=${1360} />
        <h2 class="t tt-browse" style="--x:56;--y:1884;--fs:36">Browse Games</h2>
        ${GAMES.map((g, i) => html`<${GameCard} key=${i} name=${g.name} art=${g.art} speed=${g.speed} logo=${!!g.logo} x=${33} y=${CARD_TOP + CARD_STEP * i} onOpen=${play} />`)}
        <${PreviousRewards} x=${148} y=${END + 93} onOpen=${soon("Previous rewards")} />
      </div>
    </div>
    <${Header} time=${html`<${Countdown} id="event" />`} ends=${words(left)} />
    <${BackButton} nav=${nav} />
  </section>`;
}
