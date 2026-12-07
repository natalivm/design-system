/* The $4,000 Treasure Trove, the event's page, from the Figma design (file "test", page "Home · Components and screen"): Trove/Page, the
   whole page, which the screens "Treasure Trove screen" and "- full length" are each an instance of, made of Trove/Header, Trove/Share,
   two Trove/Stat, Trove/Boost, Trove/Emerald Box (with Trove/Box button), Trove/Section title, Trove/Game card and Trove/See previous
   rewards (section "Events, Treasure Trove, Tasks and Money Safe components", Trove/Share and Trove/Stat in "Treasure Trove flow
   components"), and the states of the section "Treasure Trove flow". It opens from the
   Home's event banner and from the August card on Events; Back, in the top-left corner, is where it came from.

   At the top, over everything: the forest with the pot of gold, the event's title with its countdown (Trove/Title, the Home event banner's,
   ui/trove-title.js), the green hills and "Emeralds Earned" with the event's emerald bar (ui/emerald-bar.js). Under it the page scrolls, on
   its dark green: the player's share of the $4,000 (growing, dropping or none yet), what the others have collected and the share as a
   percentage (two Trove/Stat tiles, ui/trove-stat.js, the tiles of You won!), the Boost ("the more you collect, the bigger your
   share"), the Emerald Box (two boxes to open, each a rewarded video and then its emeralds; then Available in, until they are back),
   "Play games to get more emeralds" and the Home's games (home-cards.js) in their emerald version, a dark bar at the foot with 3,
   2 or 1 emeralds for how fast the game earns. Last, "See previous rewards", which opens the winners of the event before (TroveRewards).
   trove.css says how it is sized (Figma pixels, 1080 wide).

   What happens is the event's state machine, core/trove.js: coming in, the share counts from what the player saw last to what it is now
   (down, when others have collected meanwhile: Others collected counts up with it, and the percentage down); a box opens (its rewarded video over the page) or a game plays ("Playing …"), then the
   emeralds fly from the box or the card to the bar and the share counts up; 2000 qualify (You're in, a popup: screens/trove-popups.js, with the reminders on the Home, the result when the
   event ends and the prize flying to Cash out). troveFeature puts the event in the debug menu and is the Trove flow on the website.

   Each Figma component is a part here, drawn in its own frame of its Figma size and placed on the page where Trove/Page has it (x, y), so
   the Storybook shows the same code: Header, Share, Boost, EmeraldBox (and its BoxButton), SectionTitle, GameCard and PreviousRewards. */
import { html, useRef, useState, useEffect } from "../../vendor/htm-preact.js";
import { press, useEntered, useCount, BackButton } from "../ui/kit.js";
import { EmeraldBar } from "../ui/emerald-bar.js";
import { TroveTitle } from "../ui/trove-title.js";
import { WaitLine } from "../ui/onboarding-parts.js";
import { ClockIcon } from "../ui/screen-head.js";
import { FLOW } from "../core/onboarding-flow.js";
import { flyTo, rectOf } from "../ui/fly.js";
import { Countdown, useRemaining, words } from "../core/clock.js";
import { trove, SCENARIOS, GOAL, PRIZE, WINNERS, BOXES, boxReady, countOf, cents as centsOf } from "../core/trove.js";
import { TroveStat, percent } from "../ui/trove-stat.js";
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
    banner's 1080 x 550, the event's title (Trove/Title: timer, the clock and the time left, off on Previous rewards; time, words or a
    countdown; ends, the time left in words, for a screen reader), the hills and their leaves, and "Emeralds Earned" with the event's
    emerald bar (count, and done, how much of the bar is full) */
export function Header({ time = "04:15:25", ends = "", timer = true, count = "0 /  2000", done = 0 }) {
  return html`<div class="tt-head">
    <div class="f tt-art" style="--x:0;--y:0;--w:1080;--h:550">
      <img class="f" style="--x:-79;--y:-47;--w:1183;--h:606" src="assets/home/banner-bg.webp" alt="" />
      <img class="f" style="--x:165.3;--y:56.1;--w:914.5;--h:494.1" src=${A("trove.webp")} alt="A pot of gold in a tree stump" />
    </div>
    <${TroveTitle} x=${93} y=${69} timer=${timer} time=${time} ends=${ends} />
    <${Hills} />
    <${EmeraldBar} x=${487} y=${495} count=${count} done=${done} />
    <p class="t" style="--x:106;--y:527;--fs:36" aria-label=${"Emeralds earned: " + count.replace(/\s*\/\s*/, " of ")}>Emeralds Earned</p>
  </div>`;
}

/** the Emerald Box's button (Figma "Trove/Box button", 431 x 106, nested in the Emerald Box and exposed on it). state "Open": Open with
    the video mark (a box to open: a rewarded video, then its emeralds); "Waiting": both boxes are open, "Available in:" with the clock and
    time, until they are back (nothing to press). x, y: where it sits in the box */
export function BoxButton({ state = "Open", time = "2h 45 m", x = 0, y = 0, onOpen = noop }) {
  if (state === "Waiting") return html`<div class="f tt-open wait" style=${frame(x, y, 431, 106)} role="status" aria-label=${"The next boxes in " + time}>
    <span class="t c tt-in" style="--x:11;--y:7;--w:409;--fs:28">Available in:</span>
    <${ClockIcon} cls="f" style="--x:106;--y:50;--w:49;--h:49" />
    <span class="t tick" style="--x:162;--y:46;--fs:36">${time}</span>
  </div>`;
  return html`<button class="hm-btn f tt-open" style=${frame(x, y, 431, 106)} aria-label="Open the box: watch a video" onClick=${press(onOpen)}>
    <span class="t" style="--x:147;--y:21;--fs:48">Open</span>
    <img class="f" style="--x:331;--y:34;--w:59;--h:42" src=${A("video.svg")} alt="" />
  </button>`;
}

/** the time until the boxes are back, as the Box button writes it: "2h 45 m", "45 m" */
export const boxTime = (secs) => {
  const m = Math.ceil(Math.max(0, secs) / 60), h = Math.floor(m / 60);
  return h ? `${h}h ${m % 60} m` : `${m} m`;
};

/** the Emerald Box (Figma "Trove/Emerald Box", 1080 x 500): the mystery box and its shadow, how many are open (Figma "Opened"), what it
    is, and its button (BoxButton: state, time). On the page (.go) it drops in and bounces, then rattles and hops every few seconds
    (trove.css); its emeralds fly from the box (.tt-box) */
export function EmeraldBox({ opened = "0/2", state = "Open", time = "2h 45 m", x = 0, y = 0, onOpen = noop }) {
  return html`<div class="f" style=${frame(x, y, 1080, 500)}>
    <span class="f tt-shadow" style="--x:36;--y:323;--w:376;--h:35"></span>
    <img class="f tt-box" style="--x:20;--y:22;--w:415;--h:336" src=${A("box.webp")} alt="A mystery box" />
    <p class="t r" style="--x:0;--y:394;--w:278;--fs:60" aria-label=${opened.replace("/", " of ") + " boxes open"}>${opened}</p>
    <h2 class="t c tt-title" style="--x:525;--y:17;--w:408;--fs:72">Emerald Box</h2>
    <p class="t tt-p" style="--x:532;--y:153;--w:456;--fs:42">Open the box to collect your emeralds</p>
    <${BoxButton} x=${515} y=${378} state=${state} time=${time} onOpen=${onOpen} />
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
    game-N of GAMES in home-cards.js) and the dark bar at the foot with 3, 2 or 1 emeralds and the speed. at: which card it is on the
    page (where its emeralds fly from); onOpen(name, speed, at) plays it */
export function GameCard({ name = "Domino Legends", art = 1, speed = "hyper", logo = false, x = 0, y = 0, at, onOpen = noop }) {
  const s = SPEED[speed];
  return html`<button class="hm-btn f tt-game" style=${frame(x, y, 1006, 506)} data-at=${at} aria-label=${`${name}. ${s.words}: ${s.gems} emerald${s.gems > 1 ? "s" : ""}.`} onClick=${press(() => onOpen(name, speed, at))}>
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

/** the player's share of the $4,000 (Figma "Trove/Share", 1080 x 301, Trend = Up, Down or None): "Your share is growing!", "Your share
    is dropping!" (the amount in red, and the nudge to play under it: Nudge) or "Collect emeralds to get your share", and the share in
    dollars: its cents big (Cents) and the next six decimals small (More), on one baseline, so a few emeralds more or less can be seen.
    x, y: where it sits */
const SHARE_TITLE = { up: "Your share is growing!", down: "Your share is dropping!", none: "Collect emeralds to get your share" };
export function Share({ trend = "up", cents = "$0.34", more = "719208", nudge = "Others are collecting. Play to win it back!", x = 0, y = 0 }) {
  return html`<div class="f tt-share" style=${frame(x, y, 1080, 301)}>
    <h2 class="t c" style="--x:0;--y:0;--w:1080;--fs:48">${SHARE_TITLE[trend]}</h2>
    <p class=${"t tt-amt trv-num" + (trend === "down" ? " down" : "")} style="--x:0;--y:83;--w:1080" aria-label=${"Your share: " + cents + more}>
      <span style="--fs:100">${cents}</span><span style="--fs:60">${more}</span>
    </p>
    ${trend === "down" && html`<p class="t c tt-nudge" style="--x:0;--y:248;--w:1080;--fs:42">${nudge}</p>`}
  </div>`;
}

/* where Trove/Page has each part: each row's top padding is the gap above it (Header 646; Share 459, 158 of them above it; Stats 290, 70
   above, two Trove/Stat 495 wide, 16 apart, from 37; Boost 260, 70 above; Emerald Box 570, 70 above; Section title 205, 117 above; Games,
   33 above, 74 between the cards; See previous rewards 296, 102 above) */
const SHARE = 804, STATS = 1175, BOOST = 1465, BOX = 1725, TITLE = 2342;
const CARD_TOP = 2463, CARD_STEP = 580;   // the first card, and one card to the next (506 tall, 74 apart)
const END = CARD_TOP + CARD_STEP * (GAMES.length - 1) + 506;   // the foot of the last card
// how many emeralds fly to the bar when the player is back from a game, by what it gave (core/trove.js GAIN)
const flying = (gain) => (gain >= 750 ? 9 : gain >= 330 ? 6 : 4);

// the share counting from one value to another, easing out, then done(); go: the page is in place (until then it shows where it starts).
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

/** The Treasure Trove page (Figma "Trove/Page"), drawn from the event's state (core/trove.js): the header with the emeralds counted in,
    the share counting to what it is now, the games (each plays its game: "Playing …" over the page, then its emeralds fly to the bar),
    and See previous rewards. The states in Figma's section "Treasure Trove flow" (Trove 2 to Trove 5, and the three of the page: none,
    a few and all collected) are where this gets to. */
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
  // the share counts to where it is (2 s up, 2.4 s down), then the page tells the event it is seen
  const ms = s.trend === "down" ? 2400 : 2000;
  const shown = useTween(s.from, s.target, s.run + ":" + s.count, ready, ms, () => {
    const t = trove.state;
    if (t === s && t.busy && !t.gain && !t.playing) trove.settle();
  });
  // what the others have collected, counted with it (up while the share drops), and the share as a part of everything (Trove/Stat)
  const others = useTween(s.ofrom, s.oto, s.run + ":" + s.count, ready, ms, noop);
  // back from a game: its emeralds fly from its card to the bar's emerald, and are counted in when they land
  const flown = useRef(null);
  useEffect(() => {
    if (!s.gain || !ready) return;
    const id = s.run + ":" + s.games + ":" + s.opened;   // each game and each box flies once
    if (flown.current === id) return;
    flown.current = id;
    const page = root.current, card = (s.last === "box" && page.querySelector(".tt-box")) || page.querySelector(`.tt-game[data-at="${s.last}"]`) || page.querySelector(".tt-game");
    flyTo(rectOf(card), page.querySelector(".tt-head .emb img"), flying(s.gain), A("gem.webp")).then(() => { if (trove.state === s) trove.collect(); });
  }, [s.gain, s.games, s.opened, s.run, ready]);
  const mine = useCount(s.mine, { ms: 700, run: s.run });
  const [cents, more] = centsOf(shown);
  const rewards = () => nav.go((nav.route && nav.route.pattern.startsWith("/events") ? "/events" : "") + "/trove/rewards");
  return html`<section class=${"screen fig tt" + (ready ? " go" : "")} ref=${root} aria-label="The $4,000 Treasure Trove">
    <div class="tt-body">
      <div class="tt-page" style=${`--end:${END + 102 + 194 + 69}`}>
        <${Share} y=${SHARE} trend=${s.trend} cents=${cents} more=${more} />
        <dl class="f tt-stats" style=${frame(37, STATS, 1006, 220)}>
          <${TroveStat} picture="Emeralds" label="Others collected" value=${fmt.coins(Math.round(others))} w=${495} />
          <${TroveStat} picture="Pot" label="Your share" value=${percent(shown / PRIZE)} w=${495} />
        </dl>
        <${Boost} y=${BOOST} />
        <${EmeraldBox} y=${BOX} opened=${`${s.opened}/${BOXES}`} state=${boxReady(s) ? "Open" : "Waiting"} time=${boxTime(boxLeft)} onOpen=${() => trove.open()} />
        <${SectionTitle} x=${89} y=${TITLE} />
        ${GAMES.map((g, i) => html`<${GameCard} key=${i} at=${i} name=${g.name} art=${g.art} speed=${g.speed} logo=${!!g.logo} x=${33} y=${CARD_TOP + CARD_STEP * i}
          onOpen=${(name, speed, at) => trove.play(name, speed, at)} />`)}
        <${PreviousRewards} x=${148} y=${END + 102 + 20} onOpen=${rewards} />
      </div>
    </div>
    <${Header} time=${html`<${Countdown} id="event" />`} ends=${words(left)} count=${countOf(Math.round(mine))} done=${Math.min(1, mine / GOAL)} />
    <${BackButton} nav=${nav} />
    ${(s.playing || s.boxing) && html`<div class="ob-layer"><${WaitLine} line=${s.playing ? `Playing ${s.playing}…` : FLOW.video.title} /></div>`}
  </section>`;
}

/* the Previous rewards page (Figma "Trove 11 · Previous rewards"): the header with the event that ended (its timer off), "Congratulations,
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
    <${Header} timer=${false} count=${countOf(p.mine)} done=${Math.min(1, p.mine / GOAL)} />
    ${won && html`<ol class="ld-you tt-you" start=${p.rank}><${Row} kind="you" rank=${p.rank} name="YOU" score=${fmt.cash(p.prize)} medal=${false} /></ol>`}
    <${BackButton} nav=${nav} />
  </section>`;
}

/* ---------- the feature: the debug menu, the reminder on the Home, and the flow the website plays ----------
   Live in the app for every player, the first-time one and the one of a week, each from the event's start (0 emeralds, two boxes to
   open) whenever they become that player; on the website, in the Trove flow only (core/embed.js). The debug menu ("trove" and "trove-act",
   which the website's web-app page shows beside the phone) starts the event as one of the Figma states (SCENARIOS), and makes happen what
   nobody taps: a game played, others collecting, the event ending, notifications off. The reminder (Get More, Keep Going) comes up on the
   Home a moment after it is on top, when nothing else is over it (not the onboarding's dim, its popups or its waits either). */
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
  // a scenario starts on the Home: the event's banner (from the start), its reminder (in the middle) or its result (over)
  const start = (id) => { trove.start(id); nav.home(); };
  const end = () => { nav.home(); when(() => pattern() === "/", () => trove.end()); };
  const onPage = (f) => { toTrove(); when(() => PAGE.includes(pattern()), () => setTimeout(f, 500)); };
  const ACT = {
    box: { label: "Open the Emerald Box", run: () => onPage(() => trove.open()) },
    back: { label: "The boxes are back", run: () => trove.boxesBack() },
    play: { label: "Play Domino Legends", run: () => onPage(() => trove.play("Domino Legends", "hyper", 0)) },
    others: { label: "Others collect 400,000", run: () => trove.others() },
    end: { label: "The event ends", run: end },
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
  // the reminder: on the Home, once it is on top and nothing else is over it (the cash out, the Roulette, the Referral's popups)
  let later = 0;
  const quiet = () => {
    const r = referral.state, o = onboarding.state;
    return !cashout.state.view && !roulette.state.open && !(r && (r.share || r.info || r.won || r.recap || r.cf || r.push)) && !(o && (o.step || o.popup || o.wait));
  };
  const remind = () => {
    clearTimeout(later);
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

  // the frames of Figma's "Treasure Trove flow", for the website's state links (embed's show): Trove 0 to Trove 11
  const go = (path) => () => { if (pattern() !== path) nav.go(path); };
  const SHOW = {
    T0: () => { trove.pose("none", { remind: false, boxing: true }); go("/trove")(); },
    T1: () => trove.pose("almost", { popup: "more", remind: false }),
    T2: () => { trove.pose("almost", { remind: false }); go("/trove")(); },
    T3: () => { trove.pose("almost", { remind: false, playing: "Domino Legends", last: 0 }); go("/trove")(); },
    T4: () => { trove.pose("almost", { remind: false, mine: 2000 }); go("/trove")(); },
    T5: () => { trove.pose("almost", { remind: false, mine: 2000, seen: null, popup: "in" }); go("/trove")(); },
    T6: () => trove.pose("qualified", { popup: "going", remind: false }),
    T7: () => trove.start("won"),
    T8: () => trove.pose("won", { popup: null, claim: 0.56, busy: true }),
    T9: () => trove.pose("missed", { notify: true, popup: "missed" }),
    T10: () => trove.pose("missed", { notify: false, popup: "notify" }),
    T11: () => { trove.pose("almost", { remind: false }); go("/trove/rewards")(); },
  };
  const POPUP = { more: "T1", in: "T5", going: "T6", won: "T7", missed: "T9", notify: "T10" };
  const stateId = () => {
    const s = trove.state, p = pattern();
    if (s.claim != null) return "T8";
    if (POPUP[s.popup]) return POPUP[s.popup];
    if (/rewards$/.test(p)) return "T11";
    if (PAGE.includes(p)) return s.boxing ? "T0" : s.playing ? "T3" : s.trend === "down" ? "T2" : s.mine > 0 ? "T4" : null;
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
   "done". From the scenario it starts at, with the same buttons as someone playing by hand. From the start: the Home's event banner, the
   page with no share yet, the Emerald Box's two boxes (Open: a rewarded video, then the emeralds), a game (Domino Legends, the hyper one),
   back to the Home where Get More is up, Keep Playing, the share dropping on the page, games until the player has 2000 (You're in), then
   the boxes are back (nobody taps that: Play makes the wait run out) and one more grows the share; back to the Home, Keep Going (its X),
   then the event ends (Play makes that happen too, after a pause), You won and Claim! (the prize flies to Cash out), or Oh no and Okay.
   Then the next event: the banner, See previous rewards, the winners. Met in the middle (almost: the boxes open, waiting), it starts at
   Get More. */
function troveStory(nav, end) {
  const q = (sel) => document.querySelector(".layer.on " + sel);   // on the page on top, not the one sliding away under it
  const top = (sel) => document.querySelector(sel);                 // the popups' layer, over every page
  const pattern = () => (nav.route && nav.route.pattern) || "";
  const run = trove.state.run;
  const waits = {};
  let away = false;   // from the start: once, after the first game, back to the Home (Get More), so the share has dropped on return
  let grown = false;  // qualified: one more box opened, past 2000
  // true once ms have passed since this wait (by its name) began
  const after = (name, ms) => { const now = Date.now(); waits[name] = waits[name] || now; return now - waits[name] >= ms; };
  return () => {
    const s = trove.state, p = pattern(), page = PAGE.includes(p);
    if (s.playing || s.boxing || s.busy || s.gain || s.claim != null) return null;
    if (s.popup) {
      const b = top(s.popup === "going" ? ".tpx .tp-pop.on .tp-x" : ".tpx .tp-pop.on .tp-btn");
      return b && !b.disabled ? b : null;
    }
    // the event that ended has made way for the next one: the winners of the one that ended
    if (s.run !== run || s.phase !== "on") {
      if (/rewards$/.test(p)) return after("rewards", 3500) ? "done" : null;
      if (page) return q(".tt-prev");
      if (p === "/") return after("home", 1200) ? q(".hm-banner") : null;
      return q(".scr-back");
    }
    // collect: the boxes while there are some, then games, until 2000
    if (s.mine < GOAL) {
      if (page) {
        if (boxReady(s)) return q(".tt-open:not(.wait)");
        if (s.scenario === "none" && s.games === 1 && !away) { away = true; return q(".scr-back"); }
        return q('.tt-game[data-at="0"]');
      }
      if (p === "/") return s.remind ? null : q(".hm-banner");
      return q(".scr-back");
    }
    // qualified, the boxes keep giving: their wait runs out, and one more grows the share
    if (!grown) {
      if (page) {
        if (boxReady(s)) { grown = true; return q(".tt-open:not(.wait)"); }
        if (after("boxes", 1600)) trove.boxesBack();
        return null;
      }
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
