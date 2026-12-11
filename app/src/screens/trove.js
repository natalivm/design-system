/* The $4,000 Treasure Trove, the event's page, from the Figma design (file "test", page "Home · Components and screen"): Trove/Page, the
   whole page, made of Trove/Header (with Trove/Title and Trove/Info), Trove/Share block, Trove/Emerald Box (with Trove/Box button), its
   strip over the games, Trove/Game card and Trove/See previous rewards (sections "Events, Treasure Trove, Tasks and Money Safe
   components" and "Treasure Trove flow components"), and the states of the section "Treasure Trove flow". It opens from the Home's
   event banner, from the intro and the reminders on the Home, and from the August card on Events; Back, in the top-left corner, is where
   it came from.

   At the top, over everything: the forest with the fox and his sack, the event's title with its countdown (Trove/Title, the Home event
   banner's, ui/trove-title.js), the green hills and, at their foot, Trove/Info: before 2000 emeralds "Qualifying Emeralds" with the
   event's emerald bar (ui/emerald-bar.js), after it "Grow your share" with the player's share in dollars, its cents big and five more
   decimals small, so a few emeralds more or less can be seen. Under it the page scrolls, on its dark green: once qualified the share
   block (the designer's block of Keep Going!: a stack of emeralds, all players' emeralds, the player's and their share as a percentage),
   then the Emerald Box (two boxes to open, each a rewarded video and then its emeralds; then Out of stock, Next Box available in and
   -1h, a rewarded video that takes an hour off the wait), "Play games to get more emeralds" on its dark strip, and the Home's games
   (home-cards.js) in their emerald version, a dark bar at the foot with 3, 2 or 1 emeralds for how fast the game earns. Last, "See
   previous rewards", which opens the winners of the event before (TroveRewards). trove.css says how it is sized (Figma pixels, 1080
   wide).

   What happens is the event's state machine, core/trove.js: coming in, the share counts from what the player saw last to what it is now
   (down, when others have collected meanwhile: All Emeralds collected counts up with it); a box opens or -1h plays its rewarded video
   over the page, or a game plays ("Playing …"), then the emeralds fly from the box or the card to the bar (to the share block's emerald
   once qualified) and the share counts up; 2000 qualify (You're in, a popup: screens/trove-popups.js, with the intro and the reminders
   on the Home, the result when the event ends and the prize flying to Cash out). troveFeature puts the event in the debug menu and is
   the Trove flow on the website.

   The emeralds sparkle (ui/sparkle.js): the bar's, the share block's stack and emerald, the strip's and the game cards'.

   Each Figma component is a part here, drawn in its own frame of its Figma size and placed on the page where Trove/Page has it (x, y), so
   the Storybook shows the same code: Header, TroveInfo, ShareBlock, EmeraldBox (and its BoxButton), GamesStrip, SectionTitle, GameCard
   and PreviousRewards. */
import { html, useRef, useState, useEffect } from "../../vendor/htm-preact.js";
import { press, useEntered, useCount, BackButton } from "../ui/kit.js";
import { EmeraldBar } from "../ui/emerald-bar.js";
import { TroveTitle } from "../ui/trove-title.js";
import { Qualification } from "../ui/qualification.js";
import { Sparkles, GLINTS } from "../ui/sparkle.js";
import { WaitLine } from "../ui/onboarding-parts.js";
import { ClockIcon } from "../ui/screen-head.js";
import { FLOW } from "../core/onboarding-flow.js";
import { flyTo, rectOf } from "../ui/fly.js";
import { Countdown, useRemaining, words } from "../core/clock.js";
import { trove, SCENARIOS, GOAL, PRIZE, WINNERS, BOXES, BOX_WAIT, END_TOTAL, boxReady, countOf, percent, cents as centsOf } from "../core/trove.js";
import { useStore } from "../core/store.js";
import { fmt } from "../core/format.js";
import { debug } from "../core/debug.js";
import { embed } from "../core/embed.js";
import { player, become } from "../core/player.js";
import { cashout } from "../core/cashout.js";
import { roulette } from "../core/roulette.js";
import { onboarding } from "../core/onboarding.js";
import { referral } from "../core/referral.js";
import { reducedMotion } from "../core/platform.js";
import { GAMES } from "./home-cards.js";
import { Row } from "./leaders.js";

const A = (f) => "assets/trove/" + f;
const noop = () => {};
const frame = (x, y, w, h) => `--x:${x};--y:${y};--w:${w};--h:${h}`;

/* the hills over the banner's foot and their leaves (Figma "event info" in Trove/Header): vectors, drawn here in the header's 1080 x 646
   with Figma's paths, their colours the palette's (trove.css): the leaves behind (cyan/700, in the banner), the hills, the leaves in front
   (teal/600). HILLS is also the hill at the foot of the popup card's forest (screens/trove-popups.js), turned over */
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
export const HILLS = "M1080 20.2627C1080 20.2627 1027.5 2.76276 909.5 0.262756C791.5 -2.23724 642 13.7627 611 20.2627C580 26.7627 420.5 45.7627 247 46.7627C73.5001 47.7627 -0.00012207 20.2627 -0.00012207 20.2627L0 255.764H1080V20.2627Z";
const Hills = () => html`<svg class="f tt-hills" style="--x:0;--y:0;--w:1080;--h:646" viewBox="0 0 1080 646" aria-hidden="true">
  <defs><linearGradient id="tt-hills" x1="540" y1="255.764" x2="540" y2="0" gradientUnits="userSpaceOnUse"><stop class="s0" /><stop class="s1" offset="1" /></linearGradient></defs>
  <g class="back" transform="translate(0 455)">${LEAVES_BACK.map((d) => html`<path d=${d} />`)}</g>
  <path transform="translate(0 437)" fill="url(#tt-hills)" d=${HILLS} />
  <g class="front" transform="translate(0 437)">${LEAVES_FRONT.map((d) => html`<path d=${d} />`)}</g>
</svg>`;

// Qualification Passed, Missed or Event Ended (Figma "Trove/Qualification"): ui/qualification.js, shared with the Home event banner
export { Qualification };

/** the share in dollars as "Grow your share" writes it: the cents big (Figma Cents, Baloo 100) and the decimals after them small (More,
    Baloo 60), on one baseline; x, y where it sits (its top left) */
export const Amount = ({ cents = "$0.02", more = "76338", x = 0, y = 0, cls = "" }) => html`<p class=${"t tt-amt trv-num " + cls} style=${`--x:${x};--y:${y}`} aria-label=${cents + more}>
  <span style="--fs:100">${cents}</span><span style="--fs:60">${more}</span>
</p>`;

/** which way the player's share has gone (Figma "Trove/Trend", 54 x 64.8, Trend = None, Up or Down): trend "up", their own emeralds
    came in, green; "down", others collected meanwhile, pink; null, none. An arrow beside the share, on the page while it counts and a
    moment after (the page fades it: .tt.trend in trove.css). outline: the big number's navy outline (Outline, beside the header's);
    x, y, w where it sits (as tall as it is 1.2 times wide), or inline: in a line of text, before the words (Trove/Share box) */
export const TrendArrow = ({ trend = null, outline = false, inline = false, x = 0, y = 0, w = 54 }) => trend && html`<svg
    class=${`${inline ? "in" : "f"} tt-trend ${trend}${outline ? " outline" : ""}`} style=${inline ? null : frame(x, y, w, w * 1.2)} viewBox="0 0 40 48"
    role=${inline ? null : "img"} aria-hidden=${inline ? "true" : null} aria-label=${inline ? null : trend === "up" ? "Your share went up" : "Your share went down"}>
  <path transform=${trend === "down" ? "rotate(180 20 24)" : null} d="M20 0 L40 22 H28 V48 H12 V22 H0 Z" />
</svg>`;

/** the foot of the header (Figma "Trove/Info", 1080 x 170, Show = Bar, Share or Result): "Qualifying Emeralds" and the emerald bar
    (count, done) before 2000; "Grow your share" and the share (cents, more) after; "Your share", the part of everything collected (part)
    and the prize (prize) once the event has ended (Previous rewards); with the share, trend puts the arrow before it (TrendArrow) */
export function TroveInfo({ show = "Bar", count = "0 /  2000", done = 0, cents = "$0.02", more = "76338", part = "0.014%", prize = "$0.56", trend = null, x = 0, y = 465 }) {
  return html`<div class="f tt-info" style=${frame(x, y, 1080, 170)}>
    ${show === "Bar" && html`
      <p class="t" style="--x:106;--y:62;--fs:36" aria-label=${"Qualifying emeralds: " + count.replace(/\s*\/\s*/, " of ")}>Qualifying Emeralds</p>
      <${EmeraldBar} x=${487} y=${30} count=${count} done=${done} />`}
    ${show === "Share" && html`
      <p class="t" style="--x:106;--y:62;--fs:36">Grow your share</p>
      <${TrendArrow} trend=${trend} outline x=${462} y=${52} w=${54} />
      <${Amount} x=${537} y=${10} cents=${cents} more=${more} />`}
    ${show === "Result" && html`
      <p class="t" style="--x:106;--y:62;--fs:36">Your share</p>
      <p class="t" style="--x:330;--y:62;--fs:36">${part}</p>
      <p class="t trv-num tt-prize" style="--x:661;--y:2;--fs:100">${prize}</p>`}
  </div>`;
}

/** the top, over everything (Figma "Trove/Header", 1080 x 646): the forest (the Home event banner's) and the fox with his sack (Picture)
    inside the banner's 1080 x 550, the event's title (Title: Trove/Title, with timer, the clock and the time left, off on Previous
    rewards; time, words or a countdown; ends, the time left in words, for a screen reader), Event Ended under it (ended), the hills and
    their leaves, and at their foot Trove/Info (foot: "Bar", "Share", "Result", or null for none) with what it shows */
export function Header({ title = true, picture = true, foot = "Bar", ended = false, time = "04:15:25", ends = "", timer = true, ...info }) {
  return html`<div class="tt-head">
    <div class="f tt-art" style="--x:0;--y:0;--w:1080;--h:550">
      <img class="f" style="--x:-79;--y:-47;--w:1183;--h:606" src="assets/home/banner-bg.webp" alt="" />
      ${picture && html`<img class="f" style="--x:464;--y:10;--w:616;--h:499" src=${A("fox-sack.webp")} alt="The fox with a sack of money" />`}
    </div>
    ${title && html`<${TroveTitle} x=${93} y=${69} timer=${timer} time=${time} ends=${ends} />`}
    ${ended && html`<${Qualification} status="ended" x=${78} y=${343} />`}
    <${Hills} />
    ${foot && html`<${TroveInfo} show=${foot} ...${info} />`}
  </div>`;
}

/** Your share's box in the block (Figma "Trove/Share box", 214 x 72, Trend = None, Up or Down; nested in Trove/Share block and exposed
    on it): the share (Share) on its box and, with a trend ("up", "down" or null), the arrow before it (Trove/Trend, in the line, so the
    two are centred in the box) and the box ringed in the arrow's colour; x, y where it sits in the block */
export const ShareBox = ({ share = "0.014%", trend = null, x = 0, y = 0 }) => html`<div class="f tt-sbox" style=${frame(x, y, 214, 72)}>
  <span class="f tt-tile" style="--x:0;--y:0;--w:214;--h:72"></span>
  ${trend && html`<span class=${"f tt-ring " + trend} style="--x:0;--y:0;--w:214;--h:72"></span>`}
  <span class="t c" style="--x:0;--y:9.5;--w:214;--fs:42" aria-hidden="true"><${TrendArrow} trend=${trend} inline />${share}</span>
</div>`;

/** Grow your share (Figma "Trove/Share block", 853 x 331, the designer's block of Keep Going!): the stack of emeralds on its shadow, what
    all players have collected (All), what the player has (Mine, in yellow) and their share of it (Trove/Share box: share, and trend,
    which way it has gone); x, y where it sits. Its small emerald is where the emeralds land once the player is qualified (.tt-blk-gem);
    the emeralds sparkle */
export const ShareBlock = ({ all = "22,000,000", mine = "3,080", share = "0.014%", trend = null, x = 0, y = 0 }) => html`<div class="f tt-block" style=${frame(x, y, 853, 331)}
    role="group" aria-label=${`Grow your share: all players collected ${all} emeralds, you collected ${mine}, your share is ${share}${trend ? `, ${trend}` : ""}`}>
  <span class="f tt-blk-shadow" style="--x:63;--y:196;--w:256;--h:63"></span>
  <span class="f tt-tile" style="--x:368;--y:74;--w:485;--h:72"></span>
  <span class="f tt-tile" style="--x:368;--y:240;--w:214;--h:72"></span>
  <span class="t tt-lab" style="--x:360;--y:14;--fs:36" aria-hidden="true">All Emeralds collected</span>
  <img class="f tt-blk-gem" style="--x:777;--y:9;--w:71;--h:60" src=${A("emerald.webp")} alt="" />
  <${Sparkles} x=${777} y=${9} w=${71} h=${60} at=${GLINTS.emerald} scale=${0.55} delay=${1.2} />
  <span class="t c" style="--x:368;--y:83.5;--w:485;--fs:42" aria-hidden="true">${all}</span>
  <span class="t tt-lab" style="--x:360;--y:190;--fs:36" aria-hidden="true">You collected</span>
  <span class="t c tt-mine" style="--x:368;--y:249.5;--w:214;--fs:42" aria-hidden="true">${mine}</span>
  <span class="t tt-lab" style="--x:655;--y:190;--fs:36" aria-hidden="true">Your share</span>
  <${ShareBox} x=${639} y=${240} share=${share} trend=${trend} />
  <img class="f" style="--x:54.2;--y:84.2;--w:242.5;--h:167" src=${A("gem-stack.webp")} alt="" />
  <${Sparkles} x=${54.2} y=${84.2} w=${242.5} h=${167} at=${GLINTS.stack} period=${4.2} />
</div>`;

/** the Emerald Box's button (Figma "Trove/Box button", 431 x 106, nested in the Emerald Box and exposed on it). state "Open": Open with
    the video mark (a box to open: a rewarded video, then its emeralds); "Waiting": both boxes are open, -1h with the video mark (a rewarded
    video that takes an hour off the wait). x, y: where it sits in the box */
export function BoxButton({ state = "Open", x = 0, y = 0, onOpen = noop, onMinus = noop }) {
  const wait = state === "Waiting";
  return html`<button class=${"hm-btn f tt-open" + (wait ? " wait" : "")} style=${frame(x, y, 431, 106)}
      aria-label=${wait ? "Take an hour off the wait: watch a video" : "Open the box: watch a video"} onClick=${press(wait ? onMinus : onOpen)}>
    <span class="t" style=${wait ? "--x:140;--y:20;--fs:48" : "--x:147;--y:21;--fs:48"}>${wait ? "-1h" : "Open"}</span>
    <img class="f" style=${`--x:${wait ? 255 : 331};--y:34;--w:59;--h:42`} src=${A("video.svg")} alt="" />
  </button>`;
}

/** the time until the boxes are back, as the Emerald Box writes it: "2h 45 m", "45 m" */
export const boxTime = (secs) => {
  const m = Math.ceil(Math.max(0, secs) / 60), h = Math.floor(m / 60);
  return h ? `${h}h ${m % 60} m` : `${m} m`;
};

/** the Emerald Box (Figma "Trove/Emerald Box", 1080 x 500, State = Open or Waiting): the mystery box and its shadow, what it is, and its
    button (BoxButton). Open: how many are open (Opened) and "Open the box to collect your emeralds"; Waiting: Out of stock, and "Next Box
    available in" with the clock and the time (Time) over -1h, the box grey (Figma's picture at saturation -1) and still. On the page
    (.go) a box to open drops in and bounces, then rattles and hops every few seconds (trove.css); its emeralds fly from the box (.tt-box) */
export function EmeraldBox({ opened = "0/2", state = "Open", time = "2h 45 m", x = 0, y = 0, onOpen = noop, onMinus = noop }) {
  const wait = state === "Waiting";
  return html`<div class="f" style=${frame(x, y, 1080, 500)}>
    <span class=${"f tt-shadow" + (wait ? " out" : "")} style="--x:36;--y:323;--w:376;--h:35"></span>
    <img class=${"f tt-box" + (wait ? " out" : "")} style="--x:20;--y:22;--w:415;--h:336" src=${A("box.webp")} alt=${wait ? "A mystery box, out of stock" : "A mystery box"} />
    ${wait ? html`<p class="t c" style="--x:107;--y:394;--w:232;--fs:36">Out of stock</p>`
      : html`<p class="t r" style="--x:169;--y:394;--w:109;--fs:60" aria-label=${opened.replace("/", " of ") + " boxes open"}>${opened}</p>`}
    <h2 class="t c tt-title" style="--x:525;--y:17;--w:408;--fs:72">Emerald Box</h2>
    ${wait ? html`
      <p class="t tt-p" style="--x:532;--y:153;--w:406;--fs:42">Next Box available in</p>
      <${ClockIcon} cls="f" style="--x:595;--y:229;--w:65;--h:65" />
      <p class="t tick" style="--x:679;--y:231;--fs:48" role="timer">${time}</p>`
      : html`<p class="t tt-p" style="--x:532;--y:153;--w:456;--fs:42">Open the box to collect your emeralds</p>`}
    <${BoxButton} x=${515} y=${378} state=${state} onOpen=${onOpen} onMinus=${onMinus} />
  </div>`;
}

/** the strip over the games (in Figma's Trove/Page, 1080 x 274): a dark band (alpha/black 25% at 30%), the emerald and "Play games to get
    more emeralds"; y where it starts */
export const GamesStrip = ({ y = 0 }) => html`<div class="f" style=${frame(0, y, 1080, 274)}>
  <span class="f tt-strip" style="--x:0;--y:124;--w:1080;--h:132"></span>
  <img class="f" style="--x:100;--y:139;--w:129.5;--h:108.8" src=${A("emerald.webp")} alt="" />
  <${Sparkles} x=${100} y=${139} w=${129.5} h=${108.8} at=${GLINTS.emerald} delay=${0.6} />
  <h2 class="t c tt-more" style="--x:246.5;--y:160;--w:667;--fs:42">Play games to get more emeralds</h2>
</div>`;

/** a title over the page (Figma "Trove/Section title", 902 x 88: Title): "Congratulations, winners!" on Previous rewards; x, y where it
    sits */
export const SectionTitle = ({ title = "Congratulations, winners!", x = 0, y = 0 }) => html`<h2 class="t c tt-more" style=${`--x:${x};--y:${y};--w:902;--fs:42`}>${title}</h2>`;

/* how fast a game earns, in emeralds (Figma "Component 6": three gems overlapping, or two) and in words; x is where the words start */
const SPEED = {
  hyper: { gems: 3, words: "Hyper Earning Speed", x: 273 },
  fast: { gems: 2, words: "Fast", x: 208 },
  slow: { gems: 1, words: "Slow", x: 131 },
};

/** a game (Figma "Trove/Game card", Speed = Hyper, Fast or Slow; Logo puts the game's logo on its picture): the Home's picture (art, the
    game-N of GAMES in home-cards.js) and the dark bar at the foot with 3, 2 or 1 emeralds and the speed. at: which card it is on the
    page (where its emeralds fly from); onOpen(name, speed, at) plays it */
export function GameCard({ name = "Domino Legends", art = 1, speed = "hyper", logo = false, x = 0, y = 0, at, onOpen = noop }) {
  const s = SPEED[speed];
  return html`<button class="hm-btn f tt-game" style=${frame(x, y, 1006, 506)} data-at=${at} aria-label=${`${name}. ${s.words}: ${s.gems} emerald${s.gems > 1 ? "s" : ""}.`} onClick=${press(() => onOpen(name, speed, at))}>
    <img class="fill" src=${"assets/home/" + `game-${art}.webp`} alt="" />
    ${logo && html`<img class="f" style="--x:18.4;--y:30;--w:402;--h:266.5" src="assets/home/logo-bsp.webp" alt="" />`}
    <span class="tt-bar"></span>
    ${Array.from({ length: s.gems }, (_, k) => html`<img class="f" style=${`--x:${18 + 77 * k};--y:409.5;--w:90;--h:90`} src=${A("gem.webp")} alt="" />`)}
    ${Array.from({ length: s.gems }, (_, k) => html`<${Sparkles} x=${18 + 77 * k} y=${409.5} w=${90} h=${90} at=${GLINTS.gem} period=${3.2} delay=${((at || 0) * 0.7 + k * 1.1) % 3.2} />`)}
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

/* where Trove/Page has each part (its rows, top to bottom): the header's row 735 (646 and 89 under it); once qualified the share block's
   331, 65 from the left; the Emerald Box's 540 (40 above it); the
   strip's 274; the games' 3970 (the first card 56 down, one card to the next 568: 506 tall, 62 apart); See previous rewards' 365 (its
   pill 122 down) */
const HEAD = 735, BLOCK = 331, BOX_ROW = 540, STRIP = 274, CARD_TOP = 56, CARD_STEP = 568, PREV = 365;
const GAMES_H = CARD_TOP + CARD_STEP * (GAMES.length - 1) + 506;
export function pageRows(qualified) {
  const block = HEAD, box = HEAD + (qualified ? BLOCK : 0) + 40, strip = box + 500, games = strip + STRIP, prev = games + GAMES_H;
  return { block, box, strip, games, prev, end: prev + PREV };
}
// how many emeralds fly to the bar when the player is back from a game or a box, by what it gave (core/trove.js GAIN, BOX_GAIN): a
// shower of them, more the more it gave
const flying = (gain) => (gain >= 750 ? 24 : gain >= 330 ? 18 : 12);

// which way a count goes ("up", "down"), from when it starts until ms later, then null; go: the page is in place and shows the share
function useTrend(from, to, key, go, ms) {
  const [t, setT] = useState(null);
  useEffect(() => {
    if (!go || from === to) { setT(null); return; }
    setT(to > from ? "up" : "down");
    const id = setTimeout(() => setT(null), ms);
    return () => clearTimeout(id);
  }, [key, go]);
  return t;
}
// how long the arrow stays once the count has got there
const TREND_HOLD = 2000;

// a number counting from one value to another, easing out, then done(); go: the page is in place (until then it shows where it starts).
// At once with reduced motion.
function useTween(from, to, key, go, ms, done) {
  const [v, setV] = useState(from), end = useRef(done);
  end.current = done;
  useEffect(() => {
    if (!go) { setV(from); return; }
    if (from === to || reducedMotion()) { setV(to); end.current(); return; }
    let raf = 0, t0 = 0;
    const step = (ts) => {
      t0 = t0 || ts;
      const p = Math.min(1, (ts - t0) / ms);
      setV(from + (to - from) * (1 - Math.pow(1 - p, 3)));
      if (p < 1) raf = requestAnimationFrame(step); else end.current();
    };
    setV(from);
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [key, go]);
  return v;
}

/** The Treasure Trove page (Figma "Trove/Page"), drawn from the event's state (core/trove.js): the header with the emeralds counted in
    (the share, once qualified), the share block, the Emerald Box, the games (each plays its game: "Playing …" over the page, then its
    emeralds fly to the bar) and See previous rewards. The frames of Figma's section "Treasure Trove flow" (Trove 2 to 5, 7, 8, and 8a
    and 8b: the share going up and down, its arrows the trend) are where this gets to. */
export function Trove({ nav }) {
  const root = useRef(null);
  const ready = useEntered(root);
  const left = useRemaining("event", 60);
  useStore(trove);
  useRemaining(trove.state.boxAt || 0, 60);   // draws again each minute while the boxes wait
  const boxLeft = trove.state.boxAt ? Math.max(0, (trove.state.boxAt - Date.now()) / 1000) : 0;
  useState(() => trove.enter());                                                   // the page is open: count from what was seen
  const s = trove.state;
  useEffect(() => { if (!trove.state.page) trove.enter(); }, [s.run]);             // a new run while it is open (the debug menu)
  useEffect(() => () => trove.leave(), []);
  useEffect(() => { if (s.boxAt && boxLeft <= 0) trove.boxesBack(); });   // the wait has run out while on the page
  // past 2000 the page stays qualified while a game's or a box's emeralds fly in (they land on the share block's emerald); the player
  // crossing 2000 has fewer until they land, so the bar takes those and the page turns over as they are counted in
  const qualified = s.mine >= GOAL;
  // the share counts to where it is (2 s up, 2.4 s down), then the page tells the event it is seen
  const ms = s.target < s.from ? 2400 : 2000;
  const shown = useTween(s.from, s.target, s.run + ":" + s.count, ready, ms, () => {
    const t = trove.state;
    if (t === s && t.busy && !t.gain && !t.playing) trove.settle();
  });
  // what all players have collected, counted with it (up while the share drops)
  const all = useTween(s.ofrom, s.oto, s.run + ":" + s.count, ready, ms, noop);
  // which way the share goes, beside it while it counts and a moment after: down when others collected meanwhile, up as the player's
  // own emeralds come in
  const trend = useTrend(s.from, s.target, s.run + ":" + s.count, ready && qualified, ms + TREND_HOLD);
  // back from a game or a box: its emeralds fly from it to the bar's emerald (the share block's, once qualified), and are counted in
  // when they land
  const flown = useRef(null);
  useEffect(() => {
    if (!s.gain || !ready) return;
    const id = s.run + ":" + s.games + ":" + s.opened;   // each game and each box flies once
    if (flown.current === id) return;
    flown.current = id;
    const page = root.current, card = (s.last === "box" && page.querySelector(".tt-box")) || page.querySelector(`.tt-game[data-at="${s.last}"]`) || page.querySelector(".tt-game");
    const to = (s.mine >= GOAL && page.querySelector(".tt-blk-gem")) || page.querySelector(".tt-head .emb img");
    flyTo(rectOf(card), to, flying(s.gain), A("gem.webp")).then(() => { if (trove.state === s) trove.collect(); });
  }, [s.gain, s.games, s.opened, s.run, ready]);
  const mine = useCount(s.mine, { ms: 700, run: s.run });
  const [cents, more] = centsOf(shown);
  const rows = pageRows(qualified);
  const rewards = () => nav.go((nav.route && nav.route.pattern.startsWith("/events") ? "/events" : "") + "/trove/rewards");
  return html`<section class=${"screen fig tt" + (ready ? " go" : "") + (trend ? " trend" : "")} ref=${root} aria-label="The $4,000 Treasure Trove"
      style=${`--trend-ms:${ms + TREND_HOLD}ms`}>
    <div class="tt-body">
      <div class="tt-page" style=${`--end:${rows.end}`}>
        ${qualified && html`<${ShareBlock} x=${65} y=${rows.block} all=${fmt.coins(Math.round(all))} mine=${fmt.coins(Math.round(mine))} share=${percent(shown / PRIZE)} trend=${trend} />`}
        <${EmeraldBox} y=${rows.box} opened=${`${s.opened}/${BOXES}`} state=${boxReady(s) ? "Open" : "Waiting"} time=${boxTime(boxLeft)}
          onOpen=${() => trove.open()} onMinus=${() => trove.minus()} />
        <${GamesStrip} y=${rows.strip} />
        ${GAMES.map((g, i) => html`<${GameCard} key=${i} at=${i} name=${g.name} art=${g.art} speed=${g.speed} logo=${!!g.logo} x=${33} y=${rows.games + CARD_TOP + CARD_STEP * i}
          onOpen=${(name, speed, at) => trove.play(name, speed, at)} />`)}
        <${PreviousRewards} x=${148} y=${rows.prev + 122} onOpen=${rewards} />
      </div>
    </div>
    <${Header} time=${html`<${Countdown} id="event" />`} ends=${words(left)} foot=${qualified ? "Share" : "Bar"}
      count=${countOf(Math.round(mine))} done=${Math.min(1, mine / GOAL)} cents=${cents} more=${more} trend=${trend} />
    <${BackButton} nav=${nav} />
    ${(s.playing || s.video) && html`<div class="ob-layer"><${WaitLine} line=${s.playing ? `Playing ${s.playing}…` : FLOW.video.title} /></div>`}
  </section>`;
}

/* the Previous rewards page (Figma "Trove 14 · Previous rewards"): the header with the event that ended (its timer off, Event Ended under
   its title, and at its foot the player's share of it and their prize; the emerald bar when they did not qualify), "Congratulations,
   winners!" and the winners (Leaderboard/Row with Medal off, the prize as the Score), from 834 down, 24 apart; the player's own row pinned
   60 from the foot when they won */
const WIN_TOP = 834, WIN_STEP = 243;
const kindOf = (rank) => (rank === 1 ? "gold" : rank === 2 ? "silver" : rank === 3 ? "bronze" : "plain");

export function TroveRewards({ nav }) {
  const root = useRef(null);
  const ready = useEntered(root);
  useStore(trove);
  const p = trove.previous, won = p.prize > 0;
  const end = WIN_TOP + WIN_STEP * WINNERS.length - 24 + (won ? 24 + 226 : 0) + 60;
  return html`<section class=${"screen fig tt tt-rewards" + (ready ? " go" : "")} ref=${root} aria-label="Previous rewards">
    <div class="tt-body">
      <div class="tt-page" style=${`--end:${end}`}>
        <${SectionTitle} title="Congratulations, winners!" x=${89} y=${706} />
        <ol class="tt-winners" style=${`--y:${WIN_TOP}`} aria-label="The winners">
          ${WINNERS.map((w) => html`<${Row} key=${w.rank} kind=${kindOf(w.rank)} rank=${w.rank} name=${w.name} score=${fmt.cash(w.prize)} medal=${false} />`)}
        </ol>
      </div>
    </div>
    <${Header} timer=${false} ended foot=${p.mine >= GOAL ? "Result" : "Bar"} count=${countOf(p.mine)} done=${Math.min(1, p.mine / GOAL)}
      part=${percent(p.mine / END_TOTAL)} prize=${fmt.cash(p.prize)} />
    ${won && html`<ol class="ld-you tt-you" start=${p.rank}><${Row} kind="you" rank=${p.rank} name="YOU" score=${fmt.cash(p.prize)} medal=${false} /></ol>`}
    <${BackButton} nav=${nav} />
  </section>`;
}

/* ---------- the feature: the debug menu, the intro and the reminders on the Home, and the flow the website plays ----------
   Live in the app for every player, the first-time one and the one of a week, each from the event's start (0 emeralds, two boxes to
   open, the intro on the Home) whenever they become that player; on the website, in the Trove flow only (core/embed.js). The debug menu
   ("trove" and "trove-act", which the website's web-app page shows beside the phone) starts the event as one of the Figma states
   (SCENARIOS), and makes happen what nobody taps: a game played, -1h, the boxes back, others collecting, the event ending, notifications
   off. The intro and the reminders (Get More, Keep Going) would come up on the Home a moment after it is on top, when nothing else is
   over it (not the onboarding's dim, its popups or its waits either); they are off (HOME_POPUPS), so the Home shows none of them, and
   the event is reached from its banner. The website's state links (Trove 1, 6, 9) still show them, and the result (You won, Oh no) still
   comes up when the event ends. */
const HOME_POPUPS = false;
const SCOPE = ["/", "/events", "/trove", "/events/trove", "/trove/rewards", "/events/trove/rewards"];
const PAGE = ["/trove", "/events/trove"];

export function troveFeature(nav) {
  const live = () => (embed ? embed.flow === "trove" : true);
  const pattern = () => (nav.route && nav.route.pattern) || "";
  // once nav is somewhere (the Home is reached through history, so it comes a moment later), then f
  const when = (where, f) => {
    if (where()) { f(); return; }
    const off = nav.subscribe(() => { if (where()) { off(); f(); } });
    setTimeout(off, 2000);
  };
  const toTrove = () => { if (PAGE.includes(pattern())) return; if (pattern() !== "/") nav.home(); when(() => pattern() === "/", () => nav.go("/trove")); };
  // a scenario starts on the Home: the intro (from the start), its reminder (in the middle) or its result (over)
  const start = (id) => { trove.start(id); nav.home(); };
  const end = () => { nav.home(); when(() => pattern() === "/", () => trove.end()); };
  const onPage = (f) => { toTrove(); when(() => PAGE.includes(pattern()), () => setTimeout(f, 500)); };
  const ACT = {
    box: { label: "Open the Emerald Box", run: () => onPage(() => trove.open()) },
    minus: { label: "-1h off the box's wait", run: () => onPage(() => trove.minus()) },
    back: { label: "The boxes are back", run: () => trove.boxesBack() },
    play: { label: "Play Domino Legends", run: () => onPage(() => trove.play("Domino Legends", "hyper", 0)) },
    others: { label: "Others collect 400,000", run: () => trove.others() },
    end: { label: "The event ends", run: end },
    begin: { label: "The next event starts", run: () => trove.begin() },
  };
  const group = () => {
    if (!live()) { debug.remove("trove"); debug.remove("trove-act"); return; }
    const s = trove.state;
    debug.set("trove", { title: "Treasure Trove", scope: SCOPE, items: Object.entries(SCENARIOS).map(([id, sc]) => ({
      label: sc.name, pick: s.scenario === id && s.on, run: () => start(id) })) });
    debug.set("trove-act", { title: "Treasure Trove: make it happen", scope: SCOPE, items: [
      ...Object.values(ACT).map((a) => ({ label: a.label, run: a.run })),
      { label: "Notifications off", pick: !s.notify, run: () => trove.setNotify(!s.notify) }] });
  };
  // the intro and the reminders: on the Home, once it is on top and nothing else is over it (the cash out, the Roulette, the Referral's
  // popups)
  let later = 0;
  const quiet = () => {
    const r = referral.state, o = onboarding.state;
    return !cashout.state.view && !roulette.state.open && !(r && (r.share || r.info || r.won || r.recap || r.cf || r.push)) && !(o && (o.step || o.popup || o.wait));
  };
  const remind = () => {
    clearTimeout(later);
    if (!HOME_POPUPS) return;
    const s = trove.state;
    if (!s.on || !s.remind || s.popup || s.phase !== "on" || pattern() !== "/") return;
    later = setTimeout(() => { if (pattern() === "/" && quiet()) trove.remind(); }, 900);
  };
  // a new player (become(), core/player.js: the start sheet, the debug menu, the website's flows): the event from its start, for them
  player.subscribe(() => trove.reset(live()));
  trove.subscribe(group); trove.subscribe(remind);
  nav.subscribe(remind); onboarding.subscribe(remind);
  player.subscribe(group);
  if (live()) trove.reset(true);
  group();

  // the frames of Figma's "Treasure Trove flow", for the website's state links (embed's show): Trove 1 to Trove 15
  const go = (path) => () => { if (pattern() !== path) nav.go(path); };
  const waiting = () => ({ opened: BOXES, boxAt: Date.now() + BOX_WAIT * 1000 });
  const SHOW = {
    T1: () => trove.pose("none", { popup: "intro", intro: false, remind: false }),
    T2: () => { trove.pose("none", { intro: false, remind: false }); go("/trove")(); },
    T3: () => { trove.pose("none", { intro: false, remind: false, video: "box" }); go("/trove")(); },
    T4: () => { trove.pose("none", { intro: false, remind: false, mine: 500, ...waiting() }); go("/trove")(); },
    T5: () => { trove.pose("none", { intro: false, remind: false, mine: 500, ...waiting(), playing: "Domino Legends", last: 0 }); go("/trove")(); },
    T6: () => trove.pose("almost", { popup: "more", remind: false }),
    T7: () => { trove.pose("almost", { remind: false, mine: 2000, seen: null, popup: "in" }); go("/trove")(); },
    T8: () => { trove.pose("qualified", { remind: false }); go("/trove")(); },
    T9: () => trove.pose("qualified", { popup: "going", remind: false }),
    T10: () => trove.start("won"),
    T11: () => trove.pose("won", { popup: null, claim: 0.56, busy: true }),
    T12: () => trove.pose("missed", { notify: true, popup: "missed" }),
    T13: () => trove.pose("missed", { notify: false, popup: "notify" }),
    T14: () => { trove.pose("almost", { remind: false }); go("/trove/rewards")(); },
    T15: () => trove.pose("ended", {}),
  };
  const POPUP = { intro: "T1", more: "T6", in: "T7", going: "T9", won: "T10", missed: "T12", notify: "T13" };
  const stateId = () => {
    const s = trove.state, p = pattern();
    if (s.claim != null) return "T11";
    if (POPUP[s.popup]) return POPUP[s.popup];
    if (/rewards$/.test(p)) return "T14";
    if (s.phase === "ended" && p === "/") return "T15";
    if (PAGE.includes(p)) return s.video === "box" ? "T3" : s.playing ? "T5" : s.mine >= GOAL ? "T8" : boxReady(s) ? "T2" : "T4";
    return null;
  };
  return {
    id: "trove", name: "Treasure Trove",
    machine: {
      start: (id = "none") => { if (!SCENARIOS[id]) throw new Error(id); start(id); },
      show: (id) => { if (!SHOW[id]) return false; SHOW[id](); return true; },
      stateId,
      subscribe: (f) => { const a = trove.subscribe(f), b = nav.subscribe(f); return () => { a(); b(); }; },
    },
    scenario: () => trove.state.scenario,
    setup: () => become("week"),
    story: () => troveStory(nav, end),
  };
}

/* ---------- Play: the story, tapped through ----------
   What a player would tap now, for the website's web-app page (core/embed.js; tools/src/kit.js taps it): a control, null to wait, or
   "done". From the scenario it starts at, with the same buttons as someone playing by hand. From the start: the intro on the Home and
   its Go to Event, the page at 0 / 2000, the Emerald Box's two boxes (Open: a rewarded video, then the emeralds), then no box and -1h (a
   video, an hour off the wait), a game (Domino Legends, the hyper one), back to the Home where Get More is up, Keep Playing, games until
   the player has 2000 (You're in, its Keep Playing a video), one more game to grow the share; back to the Home, Keep Going and Keep
   Playing, back again, then the event ends (Play makes that happen, after a pause), You won and Claim! (the prize flies to Cash out), or
   Oh no and Okay. Then the event has ended and the next one is not ready: the banner says Event Ended and opens Previous rewards, the
   winners. Met in the middle (almost: the boxes open, waiting), it starts at Get More. */
function troveStory(nav, end) {
  const q = (sel) => document.querySelector(".layer.on " + sel);   // on the page on top, not the one sliding away under it
  const top = (sel) => document.querySelector(sel);                 // the popups' layer, over every page
  const pattern = () => (nav.route && nav.route.pattern) || "";
  const run = trove.state.run;
  const waits = {};
  let away = false;   // from the start: once, after the first game, back to the Home (Get More), so the share has dropped on return
  let minus = false;  // -1h once, when the boxes are out of stock
  let grown = false;  // qualified: one more game, past 2000
  // true once ms have passed since this wait (by its name) began
  const after = (name, ms) => { const now = Date.now(); waits[name] = waits[name] || now; return now - waits[name] >= ms; };
  return () => {
    const s = trove.state, p = pattern(), page = PAGE.includes(p);
    if (s.playing || s.video || s.busy || s.gain || s.claim != null) return null;
    if (s.popup) {
      const b = top(".tpx .tp-pop.on .tp-btn");
      return b && !b.disabled ? b : null;
    }
    // the event has ended (the banner says Event Ended), or has made way for the next one: the winners of the one that ended
    if (s.run !== run || s.phase !== "on") {
      if (/rewards$/.test(p)) return after("rewards", 3500) ? "done" : null;
      if (page) return q(".tt-prev");
      if (p === "/") return after("home", 1200) ? q(".hm-banner") : null;
      return q(".scr-back");
    }
    // collect: the boxes while there are some, -1h once, then games, until 2000
    if (s.mine < GOAL) {
      if (page) {
        if (boxReady(s)) return q(".tt-open:not(.wait)");
        if (s.boxAt && !minus) { const b = q(".tt-open.wait"); if (b) minus = true; return b; }
        if (s.scenario === "none" && s.games === 1 && !away) { away = true; return q(".scr-back"); }
        return q('.tt-game[data-at="0"]');
      }
      if (p === "/") return s.remind ? null : q(".hm-banner");
      return q(".scr-back");
    }
    // qualified: one more game grows the share
    if (!grown) {
      if (page) { grown = true; return q('.tt-game[data-at="1"]'); }
      if (p === "/") return s.remind ? null : q(".hm-banner");
      return q(".scr-back");
    }
    // enough: back to the Home, Keep Going comes up, then the event ends
    if (page || /rewards$/.test(p)) return q(".scr-back");
    if (p !== "/" || s.remind) return null;
    if (after("end", 1800)) end();
    return null;
  };
}
