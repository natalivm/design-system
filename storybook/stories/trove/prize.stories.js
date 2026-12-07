import { html } from "../../../app/vendor/htm-preact.js";
import { TrovePrize } from "../../../app/src/screens/trove-popups.js";
import { docs } from "../figma.js";

export default {
  title: "Trove/Prize",
  parameters: {
    ...docs(
      "The Treasure Trove's prize: the sack of money tipped in its frame, the prize under it on a solid plaque, dark green rimmed in " +
        "gold, the amount in the event's big yellow numbers, and the sparks over them (they twinkle). The plaque grows with a longer " +
        "prize (never under 560 wide). On You won! and on the Claim, in the same place, so it stays put when Claim! is pressed and the " +
        "money flies from the sack.",
      "Trove/Prize",
    ),
    screen: "tp",
    stage: { w: 826, h: 751, dim: true },
  },
  argTypes: { prize: { name: "Prize", control: "text" } },
  args: { prize: "$0.56" },
  render: ({ prize }) => html`<${TrovePrize} prize=${prize} x=${0} y=${0} />`,
};

export const Default = {};
export const BigPrize = { name: "A bigger prize", args: { prize: "$125.40" } };
