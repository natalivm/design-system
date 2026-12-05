import { html } from "../../../app/vendor/htm-preact.js";
import { DoubleOffer } from "../../../app/src/screens/onboarding-ui.js";
import { onboarding } from "../../../app/src/core/onboarding.js";
import { FLOW } from "../../../app/src/core/onboarding-flow.js";
import { docs } from "../figma.js";

export default {
  title: "Onboarding/Double offer",
  parameters: {
    ...docs(
      "After a claim's video, when another video is ready, the offer to double it, over the Home. Offer=Coins (Double Coins, after " +
        "Task 2's video and Mission complete's): the coin pile, the coins struck out (Amount) and twice them under (Doubled), GET DOUBLE. " +
        "Offer=Time (Double Time, after the 2x offer's): Boost!, 2X COINS and the boost's length struck out (Was) with twice it (Now), " +
        "GET NOW! with the Countdown (7 seconds). GET DOUBLE and GET NOW! play the video and light up until pressed; Claim, the X or the " +
        "countdown running out keep the reward as it was. With no video ready there is no offer.",
      "Onboarding/Double offer",
    ),
    frame: "screen",
    layout: "padded",
  },
  argTypes: {
    kind: { name: "Offer", control: "inline-radio", options: ["double", "time"], labels: { double: "Coins", time: "Time" } },
    amount: { name: "Amount", control: { type: "number", min: 1, step: 100 }, if: { arg: "kind", eq: "double" } },
    count: { name: "Seconds (Countdown)", control: { type: "range", min: 0, max: FLOW.double.time.seconds }, if: { arg: "kind", eq: "time" } },
  },
  args: { kind: "double", amount: 1000, count: FLOW.double.time.seconds },
  render: ({ kind, amount, count }) => {
    onboarding.setNoAd(false);
    return html`<${DoubleOffer} s=${{ popup: kind, offer: amount, count, busy: false }} kind=${kind} live=${true} key=${kind} />`;
  },
};

export const Coins = { name: "Double Coins (Task 2)" };
export const Bonus = { name: "Double Coins (Mission complete)", args: { amount: FLOW.complete.coins } };
export const Time = { name: "Double Time", args: { kind: "time" } };
