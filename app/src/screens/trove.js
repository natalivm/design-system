/* The $4,000 Treasure Trove, the event's first page, from the Figma design (file "test", page "Home · Components and screen", section
   "Events, Treasure Trove, Tasks and Money Safe components": Trove/Page, the whole page, which the screens "Treasure Trove screen"
   31712:2758 and "- full length" 31712:2567 are each an instance of, made of Trove/Header, Trove/Boost, Trove/Emerald Box, Trove/Section
   title, Trove/Game card and Trove/See previous rewards). It opens from the Home's event banner and from the August card on Events; Back,
   in the top-left corner, is where it came from.

   At the top, over everything: the forest with the pot of gold, the event's title with its countdown (Trove/Title, the Home event banner's,
   ui/trove-title.js), the green hills and "Emeralds Earned" with the event's emerald bar (ui/emerald-bar.js). Under it the page scrolls, on
   its dark green: the Boost (the emeralds and "the more you collect, the bigger your share"), the Emerald Box (the mystery box, how many are
   open, what it is and Open with the video mark), "Play games to get more emeralds" and the Home's games (home-cards.js) in their emerald
   version, a dark bar at the foot with 3, 2 or 1 emeralds for how fast the game earns. Last, "See previous rewards". trove.css says how it
   is sized (Figma pixels, 1080 wide). When the page is in place the box drops in and bounces, then rattles and hops with a glow every few
   seconds (trove.css); the top stays still. Opening the box, the games and the previous rewards are not built yet.

   Each Figma component is a part here, drawn in its own frame of its Figma size and placed on the page where Trove/Page has it (x, y), so
   the Storybook shows the same code: Header, Boost, EmeraldBox, SectionTitle, GameCard and PreviousRewards. */
import { html, useRef } from "../../vendor/htm-preact.js";
import { press, useEntered, BackButton } from "../ui/kit.js";
import { soon } from "../ui/toast.js";
import { EmeraldBar } from "../ui/emerald-bar.js";
import { TroveTitle } from "../ui/trove-title.js";
import { Countdown, useRemaining, words } from "../core/clock.js";
import { GAMES } from "./home-cards.js";

const A = (f) => "assets/trove/" + f;
const noop = () => {};
const frame = (x, y, w, h) => `--x:${x};--y:${y};--w:${w};--h:${h}`;

/* the hills over the banner's foot and their leaves (Figma "event info" in Trove/Header): vectors, drawn here in the header's 1080 x 646
   with Figma's paths, their colours the palette's (trove.css): the leaves behind (cyan/700, in the banner), the hills, the leaves in front
   (teal/600) */
const LEAVES_BACK = [
  "M4.62313 71.0018C-0.665502 67.9227 -10.9856 58.0955 -9.95705 43.4194C-8.92847 28.7434 -6.15231 13.0759 -4.8928 7.07672C3.07533 13.723 19.4824 30.0196 21.3657 42.0353C22.8168 51.293 22.9801 58.4248 22.8056 62.4529C23.5773 57.1052 26.5488 48.7392 34.4529 43.8589C43.9063 38.0221 58.3684 34.842 64.4178 33.9816C63.7604 43.2586 58.1102 64.6577 40.7689 76.0386L4.62313 71.0018Z",
  "M105.309 81.7466C111.301 81.3965 123.878 78.6859 126.252 70.6444C128.625 62.603 129.484 53.6107 129.616 50.1197C120.124 51.7129 99.9727 56.3796 95.3094 62.3014C91.7164 66.864 89.9012 70.6106 89.1422 72.7916C89.6109 69.765 88.5832 64.6017 81.8248 60.0908C73.7416 54.6958 60.0439 49.4947 54.2055 47.5686C52.7125 52.6535 53.3944 65.3868 68.066 75.6411L105.309 81.7466Z",
  "M1007.5 68.4426C1003.03 69.5722 999.244 68.605 992.547 63.119C987.564 59.037 986.68 52.2613 985.776 49.7344C993.099 48.7057 1005.54 48.623 1010.33 51.8828C1013.84 54.2732 1016 56.4947 1017.11 57.9297C1015.6 55.3051 1013.18 49.7604 1010.29 44.0569C1006.23 36.026 1009.91 19.2996 1013.74 16.5378C1016.01 19.9178 1052.88 52.2122 1044.5 63.119L1007.5 68.4426Z",
  "M1046.94 64C1042.44 61.6054 1033.24 53.0286 1032.44 37.8776C1031.64 22.7265 1032.11 6.31293 1032.44 0C1039.44 5.65986 1054.14 19.9837 1056.94 32C1059.1 41.2582 1060.01 48.5264 1060.31 52.6694C1060.33 47.0921 1061.75 38.1156 1067.44 32C1074.24 24.6857 1085.27 19.3742 1089.93 17.6327C1090.43 27.2109 1094.9 49.8939 1082.5 64H1046.94Z",
];
const LEAVES_FRONT = [
  "M5.94172 212C1.44172 210.166 -7.75828 203.6 -8.55828 192C-9.35828 180.4 -8.89161 167.833 -8.55828 163C-1.55822 167.333 13.1419 178.3 15.9419 187.5C18.0992 194.588 19.0099 200.153 19.3143 203.325C19.3352 199.055 20.7563 192.182 26.4419 187.5C33.2419 181.9 44.2752 177.833 48.9419 176.5C49.4419 183.833 47.3419 201.2 34.9419 212H5.94172Z",
  "M92.0604 215C96.5598 213.99 105.758 210.371 106.558 203.979C107.358 197.588 106.892 190.663 106.558 188C99.5593 190.388 84.8613 196.43 82.0617 201.5C79.9047 205.406 78.9941 208.472 78.6897 210.22C78.6689 207.867 77.2479 204.08 71.5632 201.5C64.7642 198.414 53.7324 196.173 49.0664 195.439C48.5665 199.479 50.6662 209.049 63.0644 215H92.0604Z",
  "M1007.5 215.442C1003.03 216.572 999.244 215.605 992.547 210.119C987.564 206.037 986.68 199.261 985.776 196.734C993.099 195.705 1005.54 195.623 1010.33 198.883C1013.84 201.273 1016 203.495 1017.11 204.929C1015.6 202.305 1013.18 196.76 1010.29 191.057C1006.23 183.026 1009.91 166.299 1013.74 163.538C1016.01 166.918 1052.88 199.212 1044.5 210.119L1007.5 215.442Z",
  "M1046.94 211C1042.44 208.605 1033.24 200.028 1032.44 184.877C1031.64 169.726 1032.11 153.313 1032.44 147C1039.44 152.66 1054.14 166.983 1056.94 179C1059.1 188.258 1060.01 195.526 1060.31 199.669C1060.33 194.092 1061.75 185.115 1067.44 179C1074.24 171.686 1085.27 166.374 1089.93 164.632C1090.43 174.211 1094.9 196.894 1082.5 211H1046.94Z",
];
const HILLS = "M1080 20.2627C1080 20.2627 1027.5 2.76276 909.5 0.262756C791.5 -2.23724 642 13.7627 611 20.2627C580 26.7627 420.5 45.7627 247 46.7627C73.5001 47.7627 -0.00012207 20.2627 -0.00012207 20.2627L0 255.764H1080V20.2627Z";
const Hills = () => html`<svg class="f tt-hills" style="--x:0;--y:0;--w:1080;--h:646" viewBox="0 0 1080 646" aria-hidden="true">
  <defs><linearGradient id="tt-hills" x1="540" y1="255.764" x2="540" y2="0" gradientUnits="userSpaceOnUse"><stop class="s0" /><stop class="s1" offset="1" /></linearGradient></defs>
  <g class="back" transform="translate(0 455)">${LEAVES_BACK.map((d) => html`<path d=${d} />`)}</g>
  <path transform="translate(0 437)" fill="url(#tt-hills)" d=${HILLS} />
  <g class="front" transform="translate(0 437)">${LEAVES_FRONT.map((d) => html`<path d=${d} />`)}</g>
</svg>`;

/** the top, over everything (Figma "Trove/Header", 1080 x 646): the forest (the Home event banner's) and the pot of gold inside the
    banner's 1080 x 550, the event's title with its timer (Trove/Title: time, words or a countdown; ends, the time left in words, for a
    screen reader), the hills and their leaves, and "Emeralds Earned" with the event's emerald bar (count) */
export function Header({ time = "04:15:25", ends = "", count = "1000 /  2000" }) {
  return html`<div class="tt-head">
    <div class="f tt-art" style="--x:0;--y:0;--w:1080;--h:550">
      <img class="f" style="--x:-79;--y:-47;--w:1183;--h:606" src="assets/home/banner-bg.webp" alt="" />
      <img class="f" style="--x:165.3;--y:56.1;--w:914.5;--h:494.1" src=${A("trove.webp")} alt="A pot of gold in a tree stump" />
    </div>
    <${TroveTitle} x=${93} y=${69} time=${time} ends=${ends} />
    <${Hills} />
    <${EmeraldBar} x=${487} y=${495} count=${count} />
    <p class="t" style="--x:106;--y:527;--fs:36" aria-label=${"Emeralds earned: " + count.replace(/\s*\/\s*/, " of ")}>Emeralds Earned</p>
  </div>`;
}

/** the Emerald Box (Figma "Trove/Emerald Box", 1080 x 500): the mystery box and its shadow, how many are open, what it is, and Open with
    the video mark. On the page (.go) it drops in and bounces, then rattles and hops every few seconds (trove.css) */
export function EmeraldBox({ opened = "0/2", x = 0, y = 0, onOpen = noop }) {
  return html`<div class="f" style=${frame(x, y, 1080, 500)}>
    <span class="f tt-shadow" style="--x:36;--y:323;--w:376;--h:35"></span>
    <img class="f tt-box" style="--x:20;--y:22;--w:415;--h:336" src=${A("box.webp")} alt="A mystery box" />
    <p class="t r" style="--x:0;--y:394;--w:278;--fs:60" aria-label=${opened.replace("/", " of ") + " boxes open"}>${opened}</p>
    <h2 class="t c tt-title" style="--x:525;--y:17;--w:408;--fs:72">Emerald Box</h2>
    <p class="t tt-p" style="--x:532;--y:153;--w:456;--fs:42">Open the box to collect your emeralds</p>
    <button class="hm-btn f tt-open" style="--x:515;--y:378;--w:431;--h:106" aria-label="Open the box: watch a video" onClick=${press(onOpen)}>
      <span class="t" style="--x:147;--y:21;--fs:48">Open</span>
      <img class="f" style="--x:331;--y:34;--w:59;--h:42" src=${A("video.svg")} alt="" />
    </button>
  </div>`;
}

/** the Boost (Figma "Trove/Boost", 1080 x 190): a dark card with the emeralds and "the more you collect, the bigger your share of the
    $4000" */
export const Boost = ({ x = 0, y = 0 }) => html`<div class="f" style=${frame(x, y, 1080, 190)}>
  <span class="f tt-boost" style="--x:37;--y:0;--w:1006;--h:190"></span>
  <img class="f tt-gems" style="--x:98;--y:9;--w:154;--h:154" src=${A("emeralds.webp")} alt="" />
  <p class="t tt-line" style="--x:306;--y:42;--w:673;--fs:42">The more you collect, the bigger your share of the <b>$4000</b></p>
</div>`;

/** the title over the games (Figma "Trove/Section title", 902 x 88: Title); x, y where it sits */
export const SectionTitle = ({ title = "Play games to get more emeralds", x = 0, y = 0 }) => html`<h2 class="t c tt-more" style=${`--x:${x};--y:${y};--w:902;--fs:42`}>${title}</h2>`;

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

/* where Trove/Page has each part: the rows' top padding is the gap above them */
const BOOST = 716, BOX = 976, TITLE = 1593;
const CARD_TOP = 1714, CARD_STEP = 580;   // the first card, and one card to the next (506 tall, 74 apart)
const END = CARD_TOP + CARD_STEP * (GAMES.length - 1) + 506;   // the foot of the last card

export function Trove({ nav }) {
  const root = useRef(null);
  const ready = useEntered(root);
  const left = useRemaining("event", 60);
  const play = (name) => soon(name)();
  return html`<section class=${"screen fig tt" + (ready ? " go" : "")} ref=${root} aria-label="The $4,000 Treasure Trove">
    <div class="tt-body">
      <div class="tt-page" style=${`--end:${END + 102 + 194 + 69}`}>
        <${Boost} y=${BOOST} />
        <${EmeraldBox} y=${BOX} onOpen=${soon("Open the Emerald Box")} />
        <${SectionTitle} x=${89} y=${TITLE} />
        ${GAMES.map((g, i) => html`<${GameCard} key=${i} name=${g.name} art=${g.art} speed=${g.speed} logo=${!!g.logo} x=${33} y=${CARD_TOP + CARD_STEP * i} onOpen=${play} />`)}
        <${PreviousRewards} x=${148} y=${END + 102 + 20} onOpen=${soon("Previous rewards")} />
      </div>
    </div>
    <${Header} time=${html`<${Countdown} id="event" />`} ends=${words(left)} />
    <${BackButton} nav=${nav} />
  </section>`;
}
