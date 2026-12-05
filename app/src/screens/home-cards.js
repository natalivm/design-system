/* The parts of the Home that scroll, one function each, in the order they appear: the event banner, today's goal (Double Your Coins), the
   three tiles, the ad, Keep Playing, Browse New Games and the offer wall. The numbers are Figma pixels, placed with --x --y --w --h and
   --fs (see home.css); the pictures are in assets/home/, exported from the design. Each part takes what it does when it is pressed. */
import { html, useRef } from "../../vendor/htm-preact.js";
import { press, useEntered, Fragment } from "../ui/kit.js";
import { EmeraldBar } from "../ui/emerald-bar.js";
import { ClockIcon } from "../ui/screen-head.js";
import { Countdown, useRemaining, words } from "../core/clock.js";
import { Starburst } from "../ui/onboarding-parts.js";

const A = (f) => "assets/home/" + f;
const u = (n) => `calc(${n} * var(--u))`;
const pos = (o) => Object.entries(o).map(([k, v]) => `${k}:${u(v)}`).join(";");   // pos({ left: 7, width: 324 }) -> left:calc(7 * var(--u));...

/* ---------- the top: coins, the convert timer and Cash out, over the bar ----------
   `still` is a copy that only shows the numbers (the Referral's "cash lands" screen draws one over its dim): nothing to press and nothing for
   the onboarding to point at. `mark` names its cash tile for the coins that fly to it (data-rf). */
// zero: nothing to cash out, the button is grey (Figma "Home - Cash out", C2)
export function TopStrip({ coins, cash, onCash, still, mark, zero }) {
  const Cash = still ? "div" : "button";
  return html`<header class="hm-head" aria-hidden=${still ? "true" : null}>
    <div class="hm-strip">
      ${!still && html`<${Fragment}>
        <span class="f" data-coach="coins" style="--x:6;--y:28;--w:330;--h:188;pointer-events:none"></span>
        <span class="f" data-coach="convert" style="--x:392;--y:-12;--w:674;--h:230;pointer-events:none"></span>
      </${Fragment}>`}
      <img class="f" style="--x:485;--y:0;--w:105;--h:44.14" src=${A("top-arrow.svg")} alt="" />
      <p class="t mid" style="--x:33;--y:51;--w:270;--h:66;--fs:52">${coins}</p>
      <p class="t mid" style="--x:33;--y:121;--w:254;--h:56;--fs:36">Game coins</p>
      <img class="f" data-fly=${still ? null : "balance"} style="--x:253.1;--y:110.4;--w:55;--h:79" src=${A("top-coin.png")} alt="" />
      <p class="t c green tick" style="--x:407;--y:54;--w:260;--fs:52"><${Countdown} id="convert" /></p>
      <p class="t mid c" style="--x:410;--y:124;--w:254;--h:56;--fs:36">Convert in</p>
      <${Cash} class=${"hm-btn hm-cash" + (zero ? " zero" : "")} data-rf=${mark || null} aria-label=${still ? null : "Cash out " + cash} onClick=${still ? null : press(onCash)}>
        <img class="bg" src=${A("top-cash.svg")} alt="" />
        <span class="t c" style="--x:75;--y:86;--w:171;--h:41;--fs:36">Cash out</span>
        <span class="t c" style="--x:58;--y:14.9;--w:204;--h:69;--fs:52">${cash}</span>
      </${Cash}>
    </div>
  </header>`;
}

/* ---------- the event banner (Figma "Home/Event banner") ----------
   The forest, the title (Win the $4,000 Prize: text, Baloo in yellow with a navy outline), the timer beside Prize, the mystery box and the
   event's emerald bar (ui/emerald-bar.js, shared with the Events August card, which shows the same forest and box). Once the Home is in
   place (.go) the box hops now and then (.box-hop, trove.css). */
export function Banner({ onOpen }) {
  const root = useRef(null);
  const ready = useEntered(root);
  const left = useRemaining("event", 60);   // the label is kept to the minute; the timer counts the seconds
  return html`<button ref=${root} class=${"hm-btn hm-sec hm-banner" + (ready ? " go" : "")} aria-label=${`The $4,000 Treasure Trove: win the $4,000 prize, get more emeralds, 1000 of 2000. Starts in ${words(left)}.`} onClick=${press(onOpen)}>
    <img class="f" style="--x:0;--y:-23;--w:1033;--h:529" src=${A("banner-bg.webp")} alt="" />
    <span class="t prize" style="--x:98;--y:85;--fs:60">Win the</span>
    <span class="t prize" style="--x:93;--y:138;--fs:100">$4,000</span>
    <span class="t prize" style="--x:106;--y:253;--fs:60">Prize</span>
    <${ClockIcon} cls="f" style="--x:276;--y:285;--w:40;--h:40;color:var(--p-grey-50)" />
    <span class="t timer tick" style="--x:324;--y:288;--fs:28"><${Countdown} id="event" /></span>
    <span class="f box-hop" style="--x:599;--y:110;--w:304.94;--h:277"><img src=${A("banner-box.webp")} alt="" /></span>
    <${EmeraldBar} x=${480} y=${342} />
    <span class="t bold" style="--x:101;--y:375;--w:335;--fs:36">Get more emeralds</span>
  </button>`;
}

/* ---------- today's goal and Double Your Coins ---------- */
export function Goal({ onOpen }) {
  const left = useRemaining("goal", 60);
  return html`<button class="hm-btn hm-sec hm-goal" aria-label=${`Double your coins: 200 of 400k. Ends in ${words(left)}.`} onClick=${press(onOpen)}>
    <span class="t navy" style="--x:20;--y:13;--fs:36">Double your coins!</span>
    <span class="t r navy tick" style="--x:0;--y:12;--w:1004;--fs:36"><${Countdown} id="goal" /></span>
    <${ClockIcon} cls="f navy" style="--x:774;--y:4;--w:62;--h:62" />
    <span class="top"></span>
    <span class="track"></span><span class="done"></span>
    <span class="t c navy" style="--x:415;--y:127;--w:248;--fs:48">200/400k</span>
    <img class="f" style="--x:12.6;--y:93.3;--w:164;--h:133" src=${A("dyc-target.png")} alt="" />
    <img class="f" style="--x:894.8;--y:67.9;--w:126;--h:155.5" src=${A("dyc-2x.png")} alt="" />
  </button>`;
}

/* ---------- the Roulette's lights (the app's own: in Figma the tile is the picture) ----------
   Once the Home is in place the wheel's sections light up one after another, clockwise from the brown one at the top, and the bulbs on its
   rim blink in two sets, in turns, as at a fair (.hm-lights, home.css). Drawn over m-wheel.webp in the picture's own pixels (560 x 500):
   the hub at 278,211, the coloured sections from 33 to 167 out, 30 degrees each, and the middle of the gold rim at 185. Nothing is drawn on
   the gem at the top (GEM, cut out of the lights) or on the bottom of the rim, behind the coins (no bulbs past 120 degrees either way). */
const WHEEL = { x: 278, y: 211, hub: 33, edge: 167, rim: 185 };
const at = (deg, r) => {
  const a = (deg * Math.PI) / 180;
  return `${(WHEEL.x + r * Math.sin(a)).toFixed(1)} ${(WHEEL.y - r * Math.cos(a)).toFixed(1)}`;
};
const SECTIONS = Array.from({ length: 12 }, (_, i) => {
  const a = i * 30 - 14, b = i * 30 + 14;   // the section, less the gold spokes either side of it
  const { hub, edge } = WHEEL;
  return `M${at(a, hub)}L${at(a, edge)}A${edge} ${edge} 0 0 1 ${at(b, edge)}L${at(b, hub)}A${hub} ${hub} 0 0 0 ${at(a, hub)}Z`;
});
const BULBS = [];
for (let deg = -120; deg <= 120; deg += 10) if (deg) BULBS.push({ odd: (deg / 10) % 2 !== 0, xy: at(deg, WHEEL.rim).split(" ") });
const GEM = "M0 0H560V500H0ZM278 -2L246 26L278 69L310 26Z";   // the picture less the gem (with its gold edge): what the lights may cover

// on the picture's box (the tile's .group is 59 down, the picture 25 into it), but outside .group, so the tile's shadow is not redrawn as they blink
function WheelLights({ on }) {
  return html`<span class="crop" style=${pos({ left: -.5, top: 84, width: 326, height: 321 })}>
    <svg class=${"hm-lights" + (on ? " on" : "")} viewBox="0 0 560 500" preserveAspectRatio="none" aria-hidden="true" style="left:-5.37%;top:-.05%;width:110.43%;height:100.1%">
      <defs>
        <radialGradient id="hm-lit" gradientUnits="userSpaceOnUse" cx=${WHEEL.x} cy=${WHEEL.y} r=${WHEEL.edge}>
          <stop offset=".15" style="stop-color:var(--p-alpha-white-0)" /><stop offset="1" style="stop-color:var(--p-white)" />
        </radialGradient>
        <radialGradient id="hm-bulb">
          <stop offset=".3" style="stop-color:var(--p-white)" /><stop offset=".45" style="stop-color:var(--p-yellow-50)" /><stop offset="1" style="stop-color:var(--p-alpha-white-0)" />
        </radialGradient>
        <clipPath id="hm-gem"><path clip-rule="evenodd" d=${GEM} /></clipPath>
      </defs>
      <g clip-path="url(#hm-gem)">
        ${SECTIONS.map((d, i) => html`<path class="sec" style=${`--i:${i}`} d=${d} />`)}
        ${BULBS.map(({ odd, xy: [x, y] }) => html`<circle class=${odd ? "bulb odd" : "bulb"} cx=${x} cy=${y} r="17" />`)}
      </g>
    </svg>
  </span>`;
}

/* ---------- the three tiles: Tasks, Money Safe, Roulette ----------
   tasks (of 5) and gems (of 10) are how far the player is (core/progress.js; the design's are 3 and 9). Each bar is the Home/Progress bar:
   the Track at its full length and the Fill as long as the progress. The Roulette's wheel lights up once the Home is in place (WheelLights).
   boost: the onboarding's 2x coins are on, and the Tasks and Roulette tiles wear the 2x coins badge (Starburst Kind=2x coins, Figma D7),
   as the ad does.
   refresh: no spins are left (core/roulette.js: the round's spins by video and any free ones are gone), and this is when the next round
   comes (ms, as Date.now()): the Roulette tile is still (no lights) and its button says how long is left, the clock and the time, in
   place of Spin! (Figma No spins, Spin label). It still opens the Roulette, which says the same on its button. */
export function Missions({ onTasks, onSafe, onSpin, tasks = 3, gems = 9, boost, refresh = null }) {
  const root = useRef(null);
  const ready = useEntered(root);
  const out = refresh != null;
  const left = useRemaining(out ? refresh : 0, 60);   // for the label, by the minute
  const bar = (x, y, w, n, of) => html`<span class="bar" style=${pos({ left: x, top: y, width: w })}><i style=${pos({ width: (w * Math.min(n, of)) / of })}></i></span>`;
  return html`<div ref=${root} class="hm-sec hm-mis">
    <button class="hm-btn hm-tile" style=${pos({ left: 7, width: 324 })} aria-label=${`Tasks, ${tasks} of 5 done`} onClick=${press(onTasks)}>
      <span class="ttl" style=${pos({ left: 16.5, width: 273 })}>Tasks</span>
      <span class="panel"></span>
      <span class="sky" style="background:radial-gradient(ellipse 57% 57% at 53% 43%,var(--p-blue-350) 0,var(--p-blue-450) 50%,var(--p-blue-450) 75%,var(--p-blue-550) 100%)"></span>
      <span class="crop" style=${pos({ left: 16.5, top: 91, width: 304, height: 246 })}><img src=${A("m-tasks.webp")} alt="" style="left:0;top:0;width:100%;height:123.38%" /></span>
      <span class="count" style=${pos({ left: 237, top: 357 })}>${tasks}/5</span>
      ${bar(33.94, 378, 188, tasks, 5)}
      ${boost && html`<${Starburst} kind="2x coins" x=${142.5} y=${71} />`}
    </button>
    <button class="hm-btn hm-tile" style=${pos({ left: 356, width: 325 })} aria-label=${`Money Safe, ${gems} of 10`} onClick=${press(onSafe)}>
      <span class="ttl" style=${pos({ left: 3.5, width: 315 })}>Money Safe</span>
      <span class="panel"></span>
      <span class="sky" style="background:radial-gradient(ellipse 153% 192% at 50% 100%,var(--p-amber-200) 23.121%,var(--p-yellow-200) 41.045%,var(--p-yellow-200) 58.969%)"></span>
      <span class="crop" style=${pos({ left: .5, top: 85, width: 325, height: 250 })}><img src=${A("m-safe.webp")} alt="" style="left:-12.47%;top:-11.65%;width:124.66%;height:146.68%" /></span>
      <span class="count" style=${pos({ left: 220, top: 356 })}>${gems}/10</span>
      ${bar(34.84, 377, 165, gems, 10)}
    </button>
    <button class=${"hm-btn hm-tile spin" + (out ? " out" : "")} style=${pos({ left: 706, width: 325 })} aria-label=${out ? `Roulette. No spins left, more in ${words(left)}.` : "Roulette. Spin!"} onClick=${press(onSpin)}>
      <span class="ttl" style=${pos({ left: .5, width: 315 })}>Roulette</span>
      <span class="group">
        <span class="sky" style="background:radial-gradient(ellipse 153% 192% at 50% 100%,var(--p-amber-400) 23.121%,var(--p-pink-450) 58.969%)"></span>
        <span class="crop" style=${pos({ left: -.5, top: 25, width: 326, height: 321 })}><img src=${A("m-wheel.webp")} alt="" style="left:-5.37%;top:-.05%;width:110.43%;height:100.1%" /></span>
        <span class="go">${out ? html`<${ClockIcon} /><b class="tick"><${Countdown} at=${refresh} /></b>` : html`<b>Spin!</b>`}</span>
      </span>
      <${WheelLights} on=${ready && !out} />
      ${boost && html`<${Starburst} kind="2x coins" x=${152.5} y=${71} />`}
    </button>
  </div>`;
}

/* ---------- the ad ---------- */
// boost: the onboarding's 2x coins are on, and the ad wears the 2x coins badge too
export function Ad({ onOpen, boost }) {
  return html`<button class="hm-btn hm-sec hm-ad" aria-label="Watch a video and get 50,000 coins" onClick=${press(onOpen)}>
    <img class="fill" src=${A("ad-bg.webp")} alt="" />
    <img class="f" style="--x:570.2;--y:174.7;--w:317.5;--h:93" src=${A("ad-50000.webp")} alt="" />
    <img class="f" style="--x:896;--y:147;--w:114;--h:134" src=${A("coin.webp")} alt="" />
    ${boost && html`<${Starburst} kind="2x coins" x=${11} y=${65} />`}
  </button>`;
}

/* ---------- Keep Playing ---------- */
const RECENT = ["Solitaire", "Water Sort", "Block Puzzle", "Word Search"];

export function Recent({ onOpen }) {
  return html`<div class="hm-sec hm-rec">
    <img class="f" style="--x:0;--y:0;--w:53;--h:53.63" src=${A("title-icon.png")} alt="" />
    <h2 class="hm-title" style=${pos({ left: 77, top: 2 }) + ";font-size:" + u(36)}>Keep Playing</h2>
    ${RECENT.map((name, i) => html`<button class="hm-btn tile" key=${name} style=${pos({ left: 3.75 + 255 * i })} aria-label=${"Play " + name} onClick=${press(() => onOpen(name))}>
      <img class="fill" src=${A(`recent-${i + 1}.webp`)} alt="" />
    </button>`)}
  </div>`;
}

/* ---------- Browse New Games ---------- */
// how fast a game pays: its tag and the picture it is drawn with (see LABEL). The Treasure Trove lists the same games (screens/trove.js).
export const GAMES = [
  { name: "Domino Legends", art: 1, speed: "hyper", paid: "$59,093" },
  { name: "Yatzy", art: 2, speed: "fast", paid: "$10,586" },
  { name: "Water Sort Puzzle", art: 3, speed: "slow", paid: "$2,432" },
  { name: "Spades Stars", art: 4, speed: "fast", paid: "$10,586" },
  { name: "Domino Legends", art: 5, speed: "slow", paid: "$2,432" },
  { name: "Ball Sort Puzzle", art: 6, speed: "fast", paid: "$10,586", logo: true },
  { name: "Yatzy", art: 7, speed: "fast", paid: "$10,586" },
];

/* The tag at the foot of a game: Hyper, Fast or Slow with its dollar signs, and what has been paid now. The three differ in the shape and
   colour of the ribbon, the word and the dollars, so each has its own numbers (all in Figma pixels, from the Speed label component). */
const LABEL = {
  hyper: {
    strip: 766, bottom: 7, amount: { size: 60, color: "var(--p-yellow-100)", shadow: `0 ${u(4)} 0 var(--p-amber-650)`, stroke: `${u(6)} var(--p-amber-650)` },
    shape: { src: "label-v1.svg", left: 382, w: 49.99 },
    rib: { src: "label-v2.svg", box: "left:0;top:6.72%;right:59.1%;bottom:0", pad: "left:1.18%;width:98.82%" },
    word: { text: "Hyper", left: 16, top: 24.25, w: 199, size: 72, drop: 8 },
    dollars: { w: 39.36, h: 62, top: 43.9, items: [["label-c1.svg", 216.7, "-6.45% -10.16%"], ["label-c2.svg", 272.3, "-6.45% -10.16% -12.9% -10.16%"], ["label-c3.svg", 328.3, "-6.45% -10.16%"]] },
  },
  fast: {
    strip: 766, bottom: 9.33, amount: { size: 52, color: "var(--p-white)", shadow: "none" },
    shape: { src: "label-fast-v1.svg", left: 299, w: 41.49 },
    rib: { src: "label-fast-v2.svg", box: "left:0;top:21.64%;right:67.92%;bottom:0", pad: "left:1.18%;width:98.82%" },
    word: { text: "Fast", left: 28, top: 29.54, w: 141, size: 72, drop: 6 },
    dollars: { w: 31.742, h: 50, top: 58.4, items: [["label-dollar.svg", 191.7, "-8% -12.6%"], ["label-dollar.svg", 236.5, "-8% -12.6%"]] },
  },
  slow: {
    strip: 835, bottom: 9.33, amount: { size: 52, color: "var(--p-white)", shadow: "none" },
    shape: { src: "label-slow-v1.svg", left: 258, w: 36.5 },
    rib: { src: "label-slow-v2.svg", box: "left:0;bottom:0;width:" + u(288) + ";height:" + u(87), pad: "left:1.23%;width:98.77%" },
    word: { text: "Slow", left: 34, top: 42.19, w: 136, size: 60, drop: 6 },
    dollars: { w: 31.742, h: 50, top: 68.9, items: [["label-dollar.svg", 207.7, "-8% -12.6%"]] },
  },
};

function Label({ speed, paid }) {
  const L = LABEL[speed];
  const w = L.word;
  return html`<span class="lb" aria-hidden="true">
    <span class="glow"></span>
    <span class="strip" style=${"width:" + u(L.strip)}></span>
    <span class="paid" style=${"bottom:" + u(L.bottom)}>
      <span class="cash"><img src=${A("cash.webp")} alt="" /></span>
      <span>Paid now:</span>
      <b style=${`font-size:${u(L.amount.size)};color:${L.amount.color};text-shadow:${L.amount.shadow}` + (L.amount.stroke ? `;-webkit-text-stroke:${L.amount.stroke};paint-order:stroke fill` : "")}>${paid}</b>
    </span>
    <span class="shape" style=${pos({ left: L.shape.left, bottom: 0, width: L.shape.w, height: 87 })}><img src=${A(L.shape.src)} alt="" /></span>
    <span class="rib" style=${L.rib.box}><img src=${A(L.rib.src)} alt="" style=${L.rib.pad} /></span>
    ${L.dollars.items.map(([src, x, pad], i) => html`<span key=${i} style=${pos({ left: x, top: L.dollars.top, width: L.dollars.w, height: L.dollars.h })}><span class="grow" style=${"inset:" + pad}><img src=${A(src)} alt="" /></span></span>`)}
    <span class="word" style=${`left:${u(w.left)};top:${u(w.top)};width:${u(w.w)};font-size:${u(w.size)};text-shadow:0 ${u(w.drop)} 0 var(--p-orange-700)`}>${w.text}</span>
  </span>`;
}

const GAME_TOPS = [105, 664, 1223, 1782, 2347, 2906, 3465];   // y of each card in the design (the fourth is 6 taller: the next ones are 6 lower)

export function Games({ onOpen }) {
  return html`<div class="hm-sec hm-games" style=${"height:" + u(3985)}>
    <img class="f" style="--x:33;--y:0;--w:53;--h:53.63" src=${A("title-icon.png")} alt="" />
    <h2 class="hm-title" style=${pos({ left: 110, top: 2 }) + ";font-size:" + u(36)}>Browse New Games</h2>
    ${GAMES.map((g, i) => html`<button class="hm-btn game" key=${i} style=${pos({ top: GAME_TOPS[i] })} aria-label=${`${g.name}. ${g.speed} payouts, ${g.paid} paid now.`} onClick=${press(() => onOpen(g.name))}>
      <img class="fill" src=${A(`game-${g.art}.webp`)} alt="" />
      ${g.logo && html`<img class="f" style="--x:19;--y:31;--w:415;--h:275" src=${A("logo-bsp.webp")} alt="" />`}
      <${Label} speed=${g.speed} paid=${g.paid} />
    </button>`)}
  </div>`;
}

/* ---------- the offer wall ---------- */
export function Offer({ onOpen }) {
  return html`<button class="hm-btn hm-sec hm-offer" aria-label="Unique deals! Check them out, many games available and big payouts!" onClick=${press(onOpen)}>
    <img class="f" style="--x:25.45;--y:18.4;--w:255.6;--h:250" src=${A("offer-deco.svg")} alt="" />
    <span class="f rot" style="--x:12.975;--y:67.45;--w:144.38;--h:171.22"><span style=${pos({ width: 106.7, height: 146.77 }) + ";transform:rotate(-16.7deg)"}><img src=${A("offer-a.webp")} alt="" /></span></span>
    <span class="f" style="--x:84.5;--y:16;--w:121.2;--h:152.3;overflow:hidden"><img src=${A("offer-bg.webp")} alt="" style="position:absolute;left:-12.81%;top:-21%;width:320.65%;height:142.77%" /></span>
    <span class="f rot" style="--x:144.9;--y:43.87;--w:142.41;--h:167.8"><span style=${pos({ width: 113.85, height: 147 }) + ";transform:rotate(12.23deg)"}><img src=${A("offer-b.webp")} alt="" /></span></span>
    <span class="t head" style="--x:310.6;--y:41.5;--w:343.6;--fs:52">Unique Deals!</span>
    <span class="t line" style="--x:310.4;--y:124;--w:664.7;--fs:42">Check them out, many games available and big payouts!</span>
    <span class="bang">!</span>
  </button>`;
}

