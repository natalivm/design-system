/* A figure of the Treasure Trove on a solid tile (Figma "Trove/Stat", 268 x 220): its picture (Picture: the emerald, the pot of gold, the
   emerald pile), the number (Value) and what it is (Label). One component for the three tiles of You won! (screens/trove-popups.js: You
   collected, Your share, All players) and the two under the share on the Trove page (screens/trove.js: Others collected, Your share), as
   in Figma, so they cannot drift apart; the page's are wider (w), as its row has them. It is a term of a <dl>, which the screen draws
   around them (.tp-tiles, .tt-stats); the styles are .tp-stat in trove.css. */
import { html } from "../../vendor/htm-preact.js";

// each picture and its width at the tile's 60 tall (app/assets/trove/)
const PICTURE = { Emerald: ["emerald.webp", 71], Pot: ["pot.webp", 48], Emeralds: ["emeralds.webp", 60] };

/** picture: "Emerald", "Pot" or "Emeralds" (Figma Picture); value, label (Figma Value, Label); w: how wide, in Figma pixels */
export function TroveStat({ picture = "Emerald", value = "3,080", label = "You collected", w = 268 }) {
  const [src, pw] = PICTURE[picture] || PICTURE.Emerald;
  return html`<div class="tp-stat" style=${`--sw:${w}`}>
    <dt>${label}</dt>
    <dd><img src=${"assets/trove/" + src} style=${`--w:${pw}`} alt="" />${value}</dd>
  </div>`;
}

/** the share as a tile writes it: a percentage, to four decimals (a player's part of the emeralds is small: 0.0087%) */
export const percent = (part) => (Math.max(0, part) * 100).toFixed(4) + "%";
