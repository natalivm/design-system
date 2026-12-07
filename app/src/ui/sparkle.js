/* The emeralds' sparkle: glints twinkling on the Treasure Trove's emerald pictures, so they catch the light. Small white four-pointed
   stars with a cyan/150 glow (trove.css .spk) light up, turn a little and fade, one after another, each where a facet catches the light.
   On the emerald of Trove/Emerald bar (ui/emerald-bar.js: the Home event banner, the Events August card, the Trove header, the intro and
   Get More), the stack and the emerald of Trove/Share block, the strip over the games, the game cards' emeralds and Get More's pile
   (screens/trove.js, screens/trove-popups.js). An animation of the app's, as the box's hop and the bell's ring: Figma shows the pictures
   still. None with reduced motion. */
import { html } from "../../vendor/htm-preact.js";

const STAR = "M10 0C10.9 6.6 13.4 9.1 20 10C13.4 10.9 10.9 13.4 10 20C9.1 13.4 6.6 10.9 0 10C6.6 9.1 9.1 6.6 10 0Z";

/* where the glints are on each picture: x and y in parts of the picture, then the glint's size in Figma pixels at the picture's size
   in Figma (scale makes them smaller on a smaller one) */
export const GLINTS = {
  // emerald.webp, Trove/Emerald bar's (129.5 x 109): the bright point on its crown, its right edge, a facet low on the left
  emerald: [[0.43, 0.17, 34], [0.8, 0.45, 22], [0.3, 0.62, 26]],
  // gem-stack.webp, Trove/Share block's (242.5 x 167): the four emeralds' crowns and an edge
  stack: [[0.26, 0.14, 34], [0.52, 0.53, 40], [0.09, 0.56, 26], [0.78, 0.22, 28], [0.67, 0.92, 22], [0.63, 0.1, 22]],
  // gem-pile.webp, Get More's (661 x 372): the gems' bright edges, the falling ones and the pile's
  pile: [[0.42, 0.2, 40], [0.79, 0.37, 30], [0.5, 0.62, 44], [0.16, 0.3, 26], [0.7, 0.76, 34], [0.55, 0.06, 26], [0.19, 0.78, 32], [0.26, 0.14, 22]],
  // gem.webp, the game cards' emeralds (90 x 90)
  gem: [[0.4, 0.24, 26]],
};

/** glints over a picture: x, y, w, h its box (Figma pixels of what it is on, as the picture's); at: the glints (GLINTS); scale: their
    size against GLINTS'; period: one round of all of them, in seconds; delay: when the first lights, so pictures side by side do not
    twinkle together */
export const Sparkles = ({ x = 0, y = 0, w, h, at = GLINTS.emerald, scale = 1, period = 3.6, delay = 0 }) => html`<span class="f spk" style=${`--x:${x};--y:${y};--w:${w};--h:${h}`} aria-hidden="true">
  ${at.map(([px, py, s], i) => html`<svg class="spk-s" viewBox="0 0 20 20"
      style=${`left:${(px * 100).toFixed(1)}%;top:${(py * 100).toFixed(1)}%;--s:${Math.round(s * scale * 10) / 10};animation-duration:${period}s;animation-delay:${(delay + (i * period) / at.length).toFixed(2)}s`}>
    <path d=${STAR} />
  </svg>`)}
</span>`;
