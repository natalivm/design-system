/* The onboarding's parts, drawn once and used wherever they appear (screens/onboarding-ui.js puts them together; the Storybook shows each).
   Each is a Figma component in the section "Onboarding components" (page "Home · Components and screen"), with the same properties:
   Card, Dots (Task 1 to 3), Button (Tone, Size, Label, Video) with its VideoIcon, Coins (Amount), Pill (Show time, Time), Starburst (Word)
   and TwoX (2X COINS). They are in the Home's own system (home.css): Figma pixels times --u, placed with at() on .f and .t, the type scale,
   and the Home's colours --h-ob-... (the Figma variables home/onboarding/...). Their styles are in app/onboarding.css. */
import { html } from "../../vendor/htm-preact.js";
import { FLOW } from "../core/onboarding-flow.js";
import { MISSIONS } from "../core/onboarding.js";
import { press } from "./kit.js";
import { ClockIcon } from "./screen-head.js";

export const A = (f) => "assets/onboarding/" + f;
export const H = (f) => "assets/home/" + f;
// a place in Figma pixels for .f and .t (home.css). A size not given is the content's own: --w and --h are cleared, not left to come down
// from a part placed with them around this one
export const at = (x, y, w, h, fs) => `--x:${x};--y:${y};--w:${w ?? "initial"};--h:${h ?? "initial"}` + (fs ? `;--fs:${fs}` : "");

/* ---------- the parts ---------- */

// the video icon after a label: this button plays a rewarded video first. It goes when no video is ready.
export const VideoIcon = ({ x, y, w = 56, h = 37 }) => html`<svg class="f ob-vid" style=${at(x, y, w, h)} viewBox="0 0 58 39" aria-hidden="true">
  <path class="bg" d="M48.34 1C53.18 1 57.11 4.93 57.11 9.77V28.8C57.11 33.65 53.18 37.57 48.34 37.57H9.77C4.93 37.57 1 33.65 1 28.8V9.77C1 4.93 4.93 1 9.77 1Z" />
  <path class="play" d="M39.13 15.57C40.81 16.77 40.81 19.27 39.13 20.46L27.81 28.51C25.82 29.92 23.07 28.5 23.07 26.06V9.97C23.07 7.54 25.82 6.12 27.81 7.53Z" />
</svg>`;

/** the one action button: blue GO!, green Claim! (with the video icon when it plays one); the tasks' size (307 x 91) or the big one (324 x 107).
    hint: it lights up every few seconds to say tap it (a pop, a ring and a shine: .ob-btn.hint in app/onboarding.css) */
export function Button({ x, y, big, tone, label, ad, hint, onClick, disabled, coach, flyId }) {
  const w = big ? 324 : 307, h = big ? 107 : 91;
  return html`<button class=${"f ob-btn " + tone + (ad ? " ad" : "") + (hint ? " hint" : "")} style=${at(x, y, w, h)} data-coach=${coach} data-fly=${flyId}
      disabled=${disabled} aria-label=${ad ? label + ", watch a video" : label} onClick=${press(onClick)}>
    <span class="lbl">${label}</span>${ad ? html`<${VideoIcon} x=${0} y=${0} />` : null}
  </button>`;
}

/** the three dots: one fills with a check, with a pop, as each task is claimed. The card's (57 px) or the 1, 2, 3's (133 px) */
export const Dots = ({ x, y, done, big }) => html`<span class=${"f ob-dots" + (big ? " big" : "")} style=${at(x, y)} aria-label=${done + " of " + MISSIONS.length + " tasks done"}>
  ${MISSIONS.map((_, i) => html`<i class=${i < done ? "on" : ""} key=${i}>${i < done ? html`<img src=${A("check.webp")} alt="" />` : null}</i>`)}
</span>`;

/** coins, one format everywhere (Figma Onboarding/Coins): the number, then the Home's coin, 24 apart */
export const Coins = ({ x, y, n, flyId }) => html`<span class="f ob-coins" style=${at(x, y)}>
  <span class="ob-num">${n}</span><img src=${H("top-coin.png")} alt="" data-fly=${flyId} />
</span>`;

/** the light pill (Figma Onboarding/Pill): plain under the coins and the no-video line, or with the Home's clock and a time (Show time,
    Time): 15 min on the offer, the boost's live clock once it is on. One layout: the clock, then the time, both on the pill's middle */
export const Pill = ({ x, y, w, time, children }) => html`<span class=${"f ob-pill" + (time != null ? " timed" : "")} style=${at(x, y, w, 102)}>
  ${time != null && html`<${ClockIcon} cls="ob-clock" /><span class="ob-time">${time}</span>`}${children}
</span>`;

// the starburst with its word (Boost!, It's ON), tilted as in Figma
export const STAR = "M126.81 31.17L107.05 16.28C103.48 13.58 98.31 15.61 97.53 20.02L93.39 43.46C92.77 46.98 89.23 49.18 85.8 48.18L61.98 41.24C57.63 39.97 53.5 43.8 54.43 48.23L59.25 71.16C59.99 74.72 57.44 78.11 53.82 78.38L29.37 80.2C24.79 80.54 22.28 85.68 24.81 89.5L37.75 109.01C39.78 112.08 38.6 116.23 35.27 117.78L13.48 127.86C9.29 129.8 8.77 135.54 12.54 138.2L31.94 151.91C34.95 154.04 35.34 158.35 32.77 160.99L16.35 177.87C13.14 181.17 14.69 186.71 19.15 187.86L42.65 193.95C46.19 194.86 48.09 198.7 46.68 202.08L37.64 223.63C35.88 227.84 39.26 232.39 43.8 231.92L68.37 229.34C71.95 228.97 75.06 231.81 75 235.41L74.62 258.99C74.55 263.49 79.27 266.47 83.3 264.45L105.51 253.34C108.68 251.76 112.53 253.25 113.8 256.57L122.39 279.04C123.98 283.21 129.41 284.24 132.42 280.95L149 262.81C151.37 260.21 155.47 260.21 157.85 262.81L174.43 280.95C177.44 284.24 182.87 283.21 184.46 279.04L193.05 256.57C194.32 253.25 198.17 251.76 201.34 253.34L223.55 264.45C227.57 266.47 232.3 263.49 232.23 258.99L231.85 235.41C231.79 231.81 234.89 228.97 238.47 229.34L263.05 231.92C267.59 232.39 270.97 227.84 269.21 223.63L260.17 202.08C258.75 198.7 260.66 194.86 264.2 193.95L287.7 187.86C292.16 186.71 293.71 181.17 290.49 177.87L274.07 160.99C271.5 158.35 271.9 154.04 274.91 151.91L294.31 138.2C298.08 135.54 297.56 129.8 293.37 127.86L271.58 117.78C268.24 116.23 267.07 112.08 269.1 109.01L282.04 89.5C284.57 85.68 282.06 80.54 277.48 80.2L253.03 78.38C249.41 78.11 246.86 74.72 247.6 71.16L252.42 48.23C253.35 43.8 249.22 39.97 244.87 41.24L221.04 48.18C217.62 49.18 214.08 46.98 213.46 43.46L209.31 20.02C208.53 15.61 203.37 13.58 199.79 16.28L180.04 31.17C177.22 33.3 173.18 32.54 171.32 29.54L158.53 8.84C156.18 5.05 150.67 5.05 148.32 8.84L135.52 29.54C133.67 32.54 129.63 33.3 126.81 31.17Z";
export const Starburst = ({ x, y, word }) => html`<span class="f ob-star" style=${at(x, y, 300, 290)}>
  <svg viewBox="3.4 -0.4 300 290" aria-hidden="true"><path d=${STAR} /></svg>
  <span class="word">${word.split(" ").map((w, i) => html`${i ? html`<br />` : null}${w}`)}</span>
</span>`;

/** 2X COINS, in Baloo: the 2X gold with its hard shadow */
export const TwoX = ({ x, y }) => html`<span class="t ob-2x" style=${at(x, y, null, null, 72)}><b>${FLOW.boost.x}</b> ${FLOW.boost.word}</span>`;

/** the purple card everything in the onboarding sits on */
export const Card = ({ h, cls = "", children }) => html`<div class=${"ob-card " + cls} style=${`--ch:${h}`} data-ob="card">${children}</div>`;
