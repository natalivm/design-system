/* The parts of the Home that scroll, one function each, in the order they appear: the event banner, today's goal (Double Your Coins), the
   three tiles, the ad, Keep Playing, Browse New Games and the offer wall. The numbers are Figma pixels, placed with --x --y --w --h and
   --fs (see home.css); the pictures are in assets/home/, exported from the design. Each part takes what it does when it is pressed. */
import { html } from "../../vendor/htm-preact.js";
import { press } from "../ui/kit.js";
import { Countdown, useRemaining, words } from "../core/clock.js";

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

/* ---------- the event banner ---------- */
// The same banner is the August card on Events (screens/events.js): a change here shows in both. There it is `plain`: the art without the
// chip, the dots and the "i", because the card says when it starts in its own row above.
export function Banner({ onOpen, onInfo, plain }) {
  const left = useRemaining("event", 60);   // the label is kept to the minute; the chip counts the seconds
  return html`<div class=${"hm-sec hm-banner" + (plain ? " plain" : "")}>
    <button class="hm-btn hit" aria-label=${`The $4,000 Treasure Trove. Starts in ${words(left)}.`} onClick=${press(onOpen)}>
      <img class="fill" src=${A("banner-bg.webp")} alt="" />
      <img class="f" style="--x:20.4;--y:39.1;--w:469;--h:230.5" src=${A("banner-title.webp")} alt="" />
      ${!plain && html`<span class="pill"></span>
      <span class="t r chip" style="--x:0;--y:291;--w:246;--fs:38">Starts in</span>
      <span class="t r chip tick" style="--x:0;--y:289;--w:442;--fs:40"><${Countdown} id="event" /></span>
      <span class="dots"><i></i><i></i><i></i><i></i></span>`}
    </button>
    ${!plain && html`<button class="info" aria-label="About this event" onClick=${press(onInfo)}>i</button>`}
  </div>`;
}

/* ---------- today's goal and Double Your Coins ---------- */
// the seven days of the strip: x is the circle, nx the number under it, cx where the cash picture goes
const DAYS = [
  { x: 257, kind: "done", n: "1", nx: 281 },
  { x: 369, kind: "done", n: "2", nx: 386 },
  { x: 481, kind: "now", n: "3", nx: 503, reward: "cash", cx: 478 },
  { x: 593, kind: "next", n: "4", nx: 611, reward: "coin" },
  { x: 705, kind: "next", n: "5", nx: 725, reward: "coin" },
  { x: 817, kind: "next", n: "6", nx: 843, reward: "cash", cx: 815 },
  { x: 929, kind: "next", n: "7", nx: 949, reward: "coin" },
];

export function Goal({ onOpen }) {
  const left = useRemaining("goal", 60);
  return html`<button class="hm-btn hm-sec hm-goal" aria-label=${`Complete today's goal to double your coins: 200 of 400k. Ends in ${words(left)}. Day 3 of 7.`} onClick=${press(onOpen)}>
    <span class="back"></span><span class="top"></span>
    <span class="t ttl cy" style="--x:280;--y:89;--fs:52">Double Your Coins!</span>
    <span class="t ttl wh" style="--x:280;--y:88;--fs:52">Double Your Coins!</span>
    <span class="t c navy" style="--x:12;--y:0;--w:469;--fs:42">Complete today’s goal</span>
    <span class="t r navy tick" style="--x:0;--y:-2;--w:1004;--fs:42"><${Countdown} id="goal" /></span>
    <img class="f" style="--x:753;--y:-5;--w:62;--h:62" src=${A("goal-timer.svg")} alt="" />
    <span class="track"></span><span class="done"></span>
    <span class="t c navy" style="--x:434;--y:185;--w:248;--fs:48">200/400k</span>
    <img class="f" style="--x:31.6;--y:151.3;--w:164;--h:133" src=${A("dyc-target.png")} alt="" />
    <img class="f" style="--x:913.8;--y:125.9;--w:126;--h:155.5" src=${A("dyc-2x.png")} alt="" />
    <span class="rail"></span>
    ${DAYS.map((d) => html`<${Fragment} key=${d.n}>
      <span class=${"day " + d.kind} style=${pos({ left: d.x, top: 319 })}></span>
      ${d.kind === "done" && html`<img class="f" style=${`--x:${d.x + 15};--y:333;--w:40;--h:40`} src=${A("dyc-check.svg")} alt="" />`}
      ${d.reward === "coin" && html`<img class="f" style=${`--x:${d.x + 1};--y:312;--w:64.85;--h:76.03`} src=${A("coin.webp")} alt="" />`}
      ${d.reward === "cash" && html`<span class="cashbox" style=${pos({ left: d.cx })}><img src=${A("cash.webp")} alt="" /></span>`}
      <span class="t white" style=${`--x:${d.nx};--y:396;--fs:38`}>${d.n}</span>
    </${Fragment}>`)}
    <img class="f" style="--x:62.1;--y:285.7;--w:88.5;--h:110" src=${A("dyc-fire.png")} alt="" />
    <span class="t white" style="--x:67;--y:396;--fs:38">Day 3</span>
  </button>`;
}

/* ---------- the three tiles: Tasks, Money Safe, Roulette ---------- */
export function Missions({ onTasks, onSafe, onSpin }) {
  const bar = (x, y, w, fill) => html`<span class="bar" style=${pos({ left: x, top: y, width: w })}><i style=${pos({ width: fill })}></i></span>`;
  return html`<div class="hm-sec hm-mis">
    <button class="hm-btn hm-tile" style=${pos({ left: 7, width: 324 })} aria-label="Tasks, 3 of 5 done" onClick=${press(onTasks)}>
      <span class="ttl" style=${pos({ left: 16.5, width: 273 })}>Tasks</span>
      <span class="panel"></span>
      <span class="sky" style="background:radial-gradient(ellipse 57% 57% at 53% 43%,var(--p-blue-350) 0,var(--p-blue-450) 50%,var(--p-blue-450) 75%,var(--p-blue-550) 100%)"></span>
      <span class="crop" style=${pos({ left: 16.5, top: 91, width: 304, height: 246 })}><img src=${A("m-tasks.webp")} alt="" style="left:0;top:0;width:100%;height:123.38%" /></span>
      <span class="count" style=${pos({ left: 237, top: 357 })}>3/5</span>
      ${bar(33.94, 378, 188, 140)}
    </button>
    <button class="hm-btn hm-tile" style=${pos({ left: 356, width: 325 })} aria-label="Money Safe, 9 of 10" onClick=${press(onSafe)}>
      <span class="ttl" style=${pos({ left: 3.5, width: 315 })}>Money Safe</span>
      <span class="panel"></span>
      <span class="sky" style="background:radial-gradient(ellipse 153% 192% at 50% 100%,var(--p-amber-200) 23.121%,var(--p-yellow-200) 41.045%,var(--p-yellow-200) 58.969%)"></span>
      <span class="crop" style=${pos({ left: .5, top: 85, width: 325, height: 250 })}><img src=${A("m-safe.webp")} alt="" style="left:-12.47%;top:-11.65%;width:124.66%;height:146.68%" /></span>
      <span class="count" style=${pos({ left: 220, top: 356 })}>9/10</span>
      ${bar(34.84, 377, 165, 133)}
    </button>
    <button class="hm-btn hm-tile spin" style=${pos({ left: 706, width: 325 })} aria-label="Roulette. Spin!" onClick=${press(onSpin)}>
      <span class="ttl" style=${pos({ left: .5, width: 315 })}>Roulette</span>
      <span class="group">
        <span class="sky" style="background:radial-gradient(ellipse 153% 192% at 50% 100%,var(--p-amber-400) 23.121%,var(--p-orange-300) 32.083%,var(--p-red-400) 41.045%,var(--p-pink-400) 50.007%,var(--p-pink-450) 58.969%)"></span>
        <span class="crop" style=${pos({ left: -.5, top: 25, width: 326, height: 321 })}><img src=${A("m-wheel.webp")} alt="" style="left:-5.37%;top:-.05%;width:110.43%;height:100.1%" /></span>
        <span class="go"><b>Spin!</b></span>
      </span>
    </button>
  </div>`;
}

/* ---------- the ad ---------- */
export function Ad({ onOpen }) {
  return html`<button class="hm-btn hm-sec hm-ad" aria-label="Watch a video and get 50,000 coins" onClick=${press(onOpen)}>
    <img class="fill" src=${A("ad-bg.webp")} alt="" />
    <img class="f" style="--x:526.1;--y:157.8;--w:403.5;--h:134" src=${A("ad-50000.webp")} alt="" />
    <img class="f" style="--x:924;--y:159;--w:114;--h:134" src=${A("coin.webp")} alt="" />
  </button>`;
}

/* ---------- Keep Playing ---------- */
const RECENT = ["Solitaire", "Water Sort", "Block Puzzle", "Word Search"];

export function Recent({ onOpen }) {
  return html`<div class="hm-sec hm-rec">
    <img class="f" style="--x:0;--y:0;--w:53;--h:53.63" src=${A("title-icon.png")} alt="" />
    <h2 class="hm-title" style=${pos({ left: 77, top: 2 }) + ";font-size:" + u(42) + ";letter-spacing:" + u(1.26)}>Keep Playing</h2>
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
    strip: 766, bottom: 7, amount: { size: 60, color: "var(--p-yellow-100)", shadow: `0 ${u(4)} 0 var(--p-amber-650)`, track: -4.2, stroke: `${u(6)} var(--p-amber-650)` },
    shape: { src: "label-v1.svg", left: 382, w: 49.99 },
    rib: { src: "label-v2.svg", box: "left:0;top:6.72%;right:59.1%;bottom:0", pad: "left:1.18%;width:98.82%" },
    word: { text: "Hyper", left: 16, top: 24.25, w: 195.2, size: 70, drop: 8, track: -4.9 },
    dollars: { w: 39.36, h: 62, top: 43.9, items: [["label-c1.svg", 216.7, "-6.45% -10.16%"], ["label-c2.svg", 272.3, "-6.45% -10.16% -12.9% -10.16%"], ["label-c3.svg", 328.3, "-6.45% -10.16%"]] },
  },
  fast: {
    strip: 766, bottom: 9.33, amount: { size: 55, color: "var(--p-white)", shadow: "none", track: 0 },
    shape: { src: "label-fast-v1.svg", left: 299, w: 41.49 },
    rib: { src: "label-fast-v2.svg", box: "left:0;top:21.64%;right:67.92%;bottom:0", pad: "left:1.18%;width:98.82%" },
    word: { text: "Fast", left: 28, top: 29.54, w: 134, size: 69, drop: 6, track: -4.83 },
    dollars: { w: 31.742, h: 50, top: 58.4, items: [["label-dollar.svg", 191.7, "-8% -12.6%"], ["label-dollar.svg", 236.5, "-8% -12.6%"]] },
  },
  slow: {
    strip: 835, bottom: 9.33, amount: { size: 55, color: "var(--p-white)", shadow: "none", track: 0 },
    shape: { src: "label-slow-v1.svg", left: 258, w: 36.5 },
    rib: { src: "label-slow-v2.svg", box: "left:0;bottom:0;width:" + u(288) + ";height:" + u(87), pad: "left:1.23%;width:98.77%" },
    word: { text: "Slow", left: 34, top: 42.19, w: 136, size: 65, drop: 6, track: -4.55 },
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
      <b style=${`font-size:${u(L.amount.size)};color:${L.amount.color};text-shadow:${L.amount.shadow};letter-spacing:${u(L.amount.track)}` + (L.amount.stroke ? `;-webkit-text-stroke:${L.amount.stroke};paint-order:stroke fill` : "")}>${paid}</b>
    </span>
    <span class="shape" style=${pos({ left: L.shape.left, bottom: 0, width: L.shape.w, height: 87 })}><img src=${A(L.shape.src)} alt="" /></span>
    <span class="rib" style=${L.rib.box}><img src=${A(L.rib.src)} alt="" style=${L.rib.pad} /></span>
    ${L.dollars.items.map(([src, x, pad], i) => html`<span key=${i} style=${pos({ left: x, top: L.dollars.top, width: L.dollars.w, height: L.dollars.h })}><span class="grow" style=${"inset:" + pad}><img src=${A(src)} alt="" /></span></span>`)}
    <span class="word" style=${`left:${u(w.left)};top:${u(w.top)};width:${u(w.w)};font-size:${u(w.size)};text-shadow:0 ${u(w.drop)} 0 var(--p-orange-700);letter-spacing:${u(w.track)}`}>${w.text}</span>
  </span>`;
}

const GAME_TOPS = [105, 664, 1223, 1782, 2347, 2906, 3465];   // y of each card in the design (the fourth is 6 taller: the next ones are 6 lower)

export function Games({ onOpen }) {
  return html`<div class="hm-sec hm-games" style=${"height:" + u(3985)}>
    <img class="f" style="--x:33;--y:0;--w:53;--h:53.63" src=${A("title-icon.png")} alt="" />
    <h2 class="hm-title" style=${pos({ left: 110, top: 2 }) + ";font-size:" + u(42) + ";letter-spacing:" + u(1.26)}>Browse New Games</h2>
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
    <span class="t" style="--x:310.6;--y:40;--w:343.7;--fs:50;color:var(--p-orange-800)">Unique Deals!</span>
    <span class="t" style="--x:310.3;--y:120;--w:664.8;--fs:45;color:var(--p-white);font-weight:600;white-space:normal">Check them out, many games available and big payouts!</span>
    <span class="bang">!</span>
  </button>`;
}

function Fragment({ children }) { return children; }
