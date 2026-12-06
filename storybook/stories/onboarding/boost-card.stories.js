import { html } from "../../../app/vendor/htm-preact.js";
import { BoostCard } from "../../../app/src/screens/onboarding-ui.js";
import { onboarding } from "../../../app/src/core/onboarding.js";
import { docs } from "../figma.js";

export default {
  title: "Onboarding/Boost card",
  parameters: docs(
    "The 2x coins. The offer (Size=Full): 2X COINS, Boost!, how long it lasts and Claim! (for a video; it lights up until it is " +
      "pressed). With no video ready the offer cannot be taken: the no-wifi sign is where the fox and the starburst were (Art off, No " +
      "video on) and a white line says why. Once taken, It’s ON with the boost's clock. When the Home is scrolled down the card folds " +
      "into the thin bar (Size=Thin) and opens again at the top: It’s ON on a smaller starburst with the clock in white, or the offer " +
      "with no video, the no-wifi sign, the line and Connecting… (the offer with a video does not fold). A player of a week has the " +
      "boost on from the start, with its live clock: the full card at the top of the Home, the thin bar when the Home is scrolled down.",
    "Onboarding/Boost card",
  ),
  argTypes: {
    size: { name: "Size", control: "inline-radio", options: ["full", "thin"], labels: { full: "Full", thin: "Thin (folded)" } },
    card: { name: "State", control: "inline-radio", options: ["offer", "on"], labels: { offer: "the offer", on: "It’s ON" } },
    video: { name: "Video ready", control: "boolean", if: { arg: "card", eq: "offer" } },
    left: { name: "Seconds left", control: { type: "number", min: 0, max: 900 }, if: { arg: "card", eq: "on" } },
  },
  args: { size: "full", card: "offer", video: true, left: 900 },
  render: ({ size, card, video, left }) => {
    onboarding.setNoAd(!video);
    return html`<section class="hm-sec ob-sec"><${BoostCard} s=${{ card, compact: size === "thin", left, busy: false }} /></section>`;
  },
};

export const Offer = {};
export const NoVideo = { name: "Offer, no video", args: { video: false } };
export const NoVideoFolded = { name: "Offer, no video, folded (Thin)", args: { video: false, size: "thin" } };
export const On = { name: "It’s ON", args: { card: "on", left: 899 } };
export const Folded = { name: "It’s ON, folded (Thin)", args: { card: "on", size: "thin", left: 754 } };
/** a player of a week's boost, as the Home draws it: the full card with the live clock (scrolling the Home folds it, see Folded) */
export const Home = {
  name: "On the Home (a player of a week)",
  argTypes: { size: { table: { disable: true } }, card: { table: { disable: true } }, video: { table: { disable: true } }, left: { table: { disable: true } } },
  render: () => html`<section class="hm-sec ob-sec"><${BoostCard} home /></section>`,
};
