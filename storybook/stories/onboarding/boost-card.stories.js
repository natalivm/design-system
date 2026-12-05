import { html } from "../../../app/vendor/htm-preact.js";
import { BoostCard } from "../../../app/src/screens/onboarding-ui.js";
import { onboarding } from "../../../app/src/core/onboarding.js";
import { docs } from "../figma.js";

export default {
  title: "Onboarding/Boost card",
  parameters: docs(
    "The 2x coins. The offer: 2X COINS, Boost!, how long it lasts and Claim! (for a video). With no video ready the offer cannot be " +
      "taken: a line says so instead. Once taken, It’s ON with the boost's clock; when the Home is scrolled down it folds into one line " +
      "(Compact), and opens again at the top.",
    "Onboarding/Boost card",
  ),
  argTypes: {
    card: { name: "State", control: "inline-radio", options: ["offer", "on"], labels: { offer: "the offer", on: "It’s ON" } },
    video: { name: "Video ready", control: "boolean", if: { arg: "card", eq: "offer" } },
    compact: { name: "Folded (Size=Compact)", control: "boolean", if: { arg: "card", eq: "on" } },
    left: { name: "Seconds left", control: { type: "number", min: 0, max: 900 }, if: { arg: "card", eq: "on" } },
  },
  args: { card: "offer", video: true, compact: false, left: 900 },
  render: ({ card, video, compact, left }) => {
    onboarding.setNoAd(!video);
    return html`<section class="hm-sec ob-sec"><${BoostCard} s=${{ card, compact, left, busy: false }} /></section>`;
  },
};

export const Offer = {};
export const NoVideo = { name: "Offer, no video", args: { video: false } };
export const On = { name: "It’s ON", args: { card: "on", left: 899 } };
export const Folded = { name: "It’s ON, folded", args: { card: "on", compact: true, left: 754 } };
