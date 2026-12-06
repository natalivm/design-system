/* The Cash Roulette's parts, one function per Figma component (page "Home - Roulette", section "Roulette components"), with the same
   properties. The wheel is built from them, not one picture, so each piece can move on its own:

     Wheel     the disc that turns: ten Sections around the Hub
     Section   one slice: its Wedge and its prize (Prize = Coins, Cash, Spins; Amount)
     Wedge     the slice's colour and its gold edges (Colour = Orange, Red, Blue, Purple, Green)
     Rim       the gold ring over the disc's edge, its 14 Lights and the pink glow around it; it stays still
     Light     one of the rim's lights
     Pin       the pin at the top that says which section won; it ticks as the sections go by
     SuperSpin Spin 10 times for a SUPER SPIN, its Bar (SpinBar) and the flame
     SpinBar   Roulette/Super Spin bar (Spins = 0 to 10): the Progress bar (Part = Track, Fill) and the count inside it
     Button    Spin it! (Video: the video icon; Free: the ribbon; Spinning: grey, it does not answer; Clock: no spins left, the time
               until the next round, and it does not answer)
     Footer    SPINS AVAILABLE, the Button and Close x
     Dim       the dim over the Home behind it (alpha/black 75%)

   They are in the Home's own system (home.css): Figma pixels times --u, placed with the numbers Figma gives (--x --y --w --h --fs on .f and
   .t), the type scale, and the colours of the shared palette (--p-..., as in Figma). Their styles are in app/roulette.css. The coin and the
   cash are the Home's pictures (assets/home/); the hub and the Super Spin's flame are pictures too (assets/roulette/), as illustrations are. */
import { html } from "../../vendor/htm-preact.js";
import { press } from "../ui/kit.js";
import { at, VideoIcon } from "../ui/onboarding-parts.js";
import { ClockIcon } from "../ui/screen-head.js";
import { SECTIONS, SLICE, SUPER, label } from "../core/roulette.js";

const R = (f) => "assets/roulette/" + f;
const H = (f) => "assets/home/" + f;

/* ---------- the geometry, in Figma pixels ----------
   The Rim is a 1140 square (the glow reaches past the ring) with the wheel's centre in its middle. The disc (Wheel) is 872 across and goes
   under the ring, which is 484 out and 428 in; the glow is a ring from 484 to 520, blurred (a 48 layer blur in Figma, a Gaussian of 24
   here). A Section is the slice's box: 269.46 wide (2 x 436 x sin 18°) and 436 tall, the centre at the middle of its bottom edge. */
export const G = { box: 1140, disc: 436, rimOut: 484, rimIn: 428, glowOut: 520, glowBlur: 24, lights: 14, lightR: 456, light: 30, hub: 219, pin: [110, 158], pinTop: 30 };
const half = Math.sin((SLICE / 2) * Math.PI / 180) * G.disc, rise = G.disc - Math.cos((SLICE / 2) * Math.PI / 180) * G.disc;
export const SECTION = { w: +(2 * half).toFixed(2), h: G.disc };
const cx = SECTION.w / 2, n2 = (v) => +v.toFixed(2);
// the slice, and the gold edges along its two sides, each 5 wide and inside the slice (so two slices side by side make one 10 wide line)
const WEDGE = `M${n2(cx)} ${G.disc}L0 ${n2(rise)}A${G.disc} ${G.disc} 0 0 1 ${n2(SECTION.w)} ${n2(rise)}Z`;
const band = (side) => {
  const ex = side < 0 ? 0 : SECTION.w, ey = rise, dx = ex - cx, dy = ey - G.disc, l = Math.hypot(dx, dy);
  const nx = (-dy / l) * 5 * -side, ny = (dx / l) * 5 * -side;   // 5 px towards the inside of the slice
  return `M${n2(cx)} ${G.disc}L${n2(ex)} ${n2(ey)}L${n2(ex + nx)} ${n2(ey + ny)}L${n2(cx + nx)} ${n2(G.disc + ny)}Z`;
};
const EDGES = band(-1) + band(1);

/** Roulette/Wedge: the slice in its colour ("orange", "red", "blue", "purple", "green"), with the gold edges along its sides */
export const Wedge = ({ colour = "green" }) => html`<svg class=${"rl-wedge " + colour} viewBox=${`0 0 ${SECTION.w} ${SECTION.h}`} aria-hidden="true"><path class="fill" d=${WEDGE} /><path class="edge" d=${EDGES} /></svg>`;

/* ---------- Roulette/Section ----------
   prize "coins" | "cash" | "spins" (Figma Prize), amount its Amount (1000, $2, 3), colour the Wedge it wears. The words read outward, the
   way the slice points: the one under the pin is upright. win: it lights up (the slice that won) */
export function Section({ prize = "coins", amount = "250", colour = "green", win = false, style = "" }) {
  return html`<span class=${"rl-sec" + (win ? " win" : "")} style=${style} aria-hidden="true">
    <${Wedge} colour=${colour} />
    ${prize === "spins" ? html`
      <span class="t rl-num" style=${at(0, 46, SECTION.w, 104, 72)}>${amount}</span>
      <span class="t rl-num" style=${at(0, 133, SECTION.w, 74, 52)}>Spins</span>` : html`
      <span class="t rl-num" style=${at(0, 57, SECTION.w, 88, 60)}>${amount}</span>
      ${prize === "cash"
        ? html`<img class="f" style=${at(n2(cx - 59), 124, 118, 108.6)} src=${H("cash.webp")} alt="" />`
        : html`<img class="f" style=${at(n2(cx - 40), 127, 80, 93.6)} src=${H("coin.webp")} alt="" />`}`}
  </span>`;
}

/** Roulette/Hub: the star in the middle (a picture) */
/** the dim over the Home behind the Cash Roulette (Figma "Roulette/Dim", palette alpha/black 75%) */
export const Dim = () => html`<div class="rl-dim"></div>`;

export const Hub = () => html`<img class="rl-hub" src=${R("hub.webp")} alt="" />`;

/* ---------- Roulette/Wheel: the disc that turns ----------
   angle: how far it has turned, clockwise (section i is under the pin at -36 x i); win: the section that won */
export function Wheel({ angle = 0, win = null, discRef }) {
  return html`<div class="rl-disc" ref=${discRef} style=${`transform:rotate(${angle}deg)`}>
    ${SECTIONS.map((s, i) => html`<${Section} key=${i} prize=${s.prize} amount=${label(s)} colour=${s.colour} win=${win === i} style=${`transform:rotate(${i * SLICE}deg)`} />`)}
    <${Hub} />
  </div>`;
}

/* ---------- Roulette/Rim ----------
   Glow (a pink/450 ring outside the gold, blurred), Shade (the shadow the ring throws on the disc) and Gold (the bevel: a radial gradient
   of the palette's golds), then the 14 Lights, small bulbs that the layer sets going: "chase" while the wheel turns, "win" when it has
   stopped */
export function Rim({ lights = "" }) {
  const c = G.box / 2, ring = (r) => `M${c - r} ${c}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
  return html`<div class=${"rl-rim" + (lights ? " " + lights : "")} aria-hidden="true">
    <svg viewBox=${`0 0 ${G.box} ${G.box}`}>
      <defs>
        <radialGradient id="rl-gold" cx=${c} cy=${c} r=${G.rimOut} gradientUnits="userSpaceOnUse">
          <stop offset="0.884" class="amber-600" /><stop offset="0.9" class="amber-400" /><stop offset="0.925" class="yellow-200" />
          <stop offset="0.955" class="yellow-100" /><stop offset="0.982" class="yellow-200" /><stop offset="1" class="amber-400" />
        </radialGradient>
        <radialGradient id="rl-shade" cx=${c} cy=${c} r=${G.rimIn} gradientUnits="userSpaceOnUse">
          <stop offset="0.93" class="shade-0" /><stop offset="1" class="shade-1" />
        </radialGradient>
        <filter id="rl-blur" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation=${G.glowBlur} /></filter>
      </defs>
      <path class="glow" d=${ring(G.glowOut) + ring(G.rimOut)} fill-rule="evenodd" filter="url(#rl-blur)" />
      <circle class="shade" cx=${c} cy=${c} r=${G.rimIn} />
      <path class="gold" d=${ring(G.rimOut) + ring(G.rimIn)} fill-rule="evenodd" />
    </svg>
    ${Array.from({ length: G.lights }, (_, i) => {
      const a = (i * 360) / G.lights * Math.PI / 180;
      return html`<${Light} key=${i} x=${n2(c + Math.sin(a) * G.lightR - G.light / 2)} y=${n2(c - Math.cos(a) * G.lightR - G.light / 2)} odd=${i % 2 === 1} />`;
    })}
  </div>`;
}

/** Roulette/Light: one of the rim's bulbs. odd: it is in the half that blinks second */
export const Light = ({ x = 0, y = 0, odd = false }) => html`<i class=${"f rl-light" + (odd ? " odd" : "")} style=${at(x, y, G.light, G.light)}></i>`;

/** Roulette/Pin: the pin at the top; tick: it gives a little as a section goes by */
export const Pin = ({ tick = 0 }) => html`<svg class=${"rl-pin" + (tick ? " tick" + (tick % 2) : "")} viewBox="0 0 110 158" aria-hidden="true">
  <path class="body" d="M55 4C83.17 4 106 26.6 106 54.48C106 79.2 82.2 112.6 62.4 150.2C59.2 156.3 50.8 156.3 47.6 150.2C27.8 112.6 4 79.2 4 54.48C4 26.6 26.83 4 55 4Z" />
  <path class="lit" d="M55 12C35 12 17 26 13.6 46C24 30 38 24 55 24C72 24 86 30 96.4 46C93 26 75 12 55 12Z" />
  <circle class="dot" cx="55" cy="54" r="24" />
</svg>`;

/* ---------- Roulette/Super Spin bar: Spins = 0 to 10 ----------
   Roulette/Progress bar, the Track at its full 846 and the Fill as long as the count (846 x spins / 10, never under 80, none at 0), each
   colour once, on its part; the count inside it on Jakarta/Bold/52, white with a navy/600 outline. 846 x 80, as the app's other bars */
export const BAR = { w: 846, h: 80 };
export function SpinBar({ x = 0, y = 0, spins = 3 }) {
  const n = Math.max(0, Math.min(SUPER, spins));
  return html`<span class="f rl-bar" style=${at(x, y, BAR.w, BAR.h)}>
    <span class="f rl-track" style=${at(0, 0, BAR.w, BAR.h)}></span>
    ${n > 0 && html`<span class="f rl-fill" style=${at(0, 0, n2(Math.max(BAR.h, (BAR.w * n) / SUPER)), BAR.h)}></span>`}
    <span class="t c mid rl-count" style=${at(0, 0, BAR.w, BAR.h, 52)}>${n}/${SUPER}</span>
  </span>`;
}

/* ---------- Roulette/Super Spin: Spin 10 times for a SUPER SPIN (Jakarta/Medium/48, SUPER SPIN in amber), its Bar and the flame ----------
   count: the exposed Bar's Spins */
export function SuperSpin({ x = 0, y = 0, count = 3 }) {
  const n = Math.max(0, Math.min(SUPER, count));
  return html`<div class="f rl-super" style=${at(x, y, 894, 206)} role="img" aria-label=${`${n} of ${SUPER} spins to a Super Spin`}>
    <p class="t c rl-line" style=${at(0, 0, 894, 60, 48)}>Spin ${SUPER} times for a <em>SUPER SPIN</em></p>
    <${SpinBar} x=${0} y=${100} spins=${n} />
    <img class="f" style=${at(763, 41, 131, 165)} src=${R("super-spin.webp")} alt="" />
  </div>`;
}

/* ---------- Roulette/Button ----------
   Spin it!, 817 x 184. label: Label; video: Video, the video icon after the words (a spin a rewarded video pays for); free: Free, the
   green ribbon on its left (a free spin); spinning: Spinning, grey, and it does not answer; clock: Clock, no spins left: the clock before
   the words, which are the time until the next round (02:45:35), and it does not answer. One component in Figma, no variants */
export function Button({ x = 0, y = 0, label: words = "Spin it!", video = false, free = false, spinning = false, clock = false, onClick }) {
  const off = spinning || clock;
  return html`<button class=${"f rl-btn" + (spinning ? " spinning" : "") + (clock ? " wait" : "")} style=${at(x, y, 817, 184)} disabled=${off}
      aria-label=${spinning ? words : clock ? "No spins left. More in " + words : words + (video ? ", watch a video" : free ? ", free spin" : "")} onClick=${off ? null : press(onClick || (() => {}))}>
    ${free && html`<span class="f rl-free" style=${at(-11, 60, 254, 64)}><svg viewBox="0 0 254 64" aria-hidden="true"><path d="M0 0H220L254 32L220 64H0Z" /></svg><span class="t c" style=${at(0, 1, 222, 62, 48)}>Free</span></span>`}
    ${clock ? html`<span class="t rl-lbl rl-wait tick" style=${at(0, 54, 817, 76, 60)}><${ClockIcon} />${words}</span>` : html`<span class="t c rl-lbl" style=${at(0, 54, 817, null, 60)}>${words}</span>`}
    ${video && html`<${VideoIcon} x=${640} y=${61} w=${96} h=${62.57} />`}
  </button>`;
}

/* ---------- Roulette/Footer: SPINS AVAILABLE, the Button and Close x ----------
   spins: Spins, the spins left (free ones and those by video); pop: a number that, when it changes, makes SPINS AVAILABLE pop (free
   spins have landed on it) */
export function Footer({ x = 0, y = 0, spins = 3, button = {}, pop = 0, onClose }) {
  return html`<div class="f rl-foot" style=${at(x, y, 1080, 400)}>
    <p class=${"t c rl-spins" + (pop ? " pop" : "")} key=${"s" + pop} style=${at(0, 0, 1080, null, 48)}>SPINS AVAILABLE: ${spins}</p>
    <${Button} x=${131.5} y=${85} ...${button} />
    <button class="t c rl-close" style=${at(432, 322, 216, 78, 60)} disabled=${button.spinning} onClick=${press(onClose || (() => {}))}>Close x</button>
  </div>`;
}
