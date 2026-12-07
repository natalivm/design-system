import { html } from "../../../app/vendor/htm-preact.js";
import { ShareBlock } from "../../../app/src/screens/trove.js";
import { docs } from "../figma.js";

export default {
  title: "Trove/Share block",
  parameters: {
    ...docs(
      "Grow your share: the designer's block, one component wherever it is (the Treasure Trove page once the player has qualified, " +
        "Keep Going! and You won!). The stack of emeralds on its shadow, what all players have collected, what the player has (in " +
        "yellow) and their share of it as a percentage, so they see how many more they need. On the page All Emeralds collected counts " +
        "up while others collect, and the player's own count and share count up as their emeralds land on its small emerald. The " +
        "emeralds sparkle (the app's animation).",
      "Trove/Share block",
    ),
    screen: "tt fig",
    stage: { w: 853, h: 331 },
  },
  argTypes: {
    all: { name: "All", control: "text" },
    mine: { name: "Mine", control: "text" },
    share: { name: "Share", control: "text" },
  },
  args: { all: "22,000,000", mine: "3,080", share: "0.014%" },
  render: (a) => html`<${ShareBlock} ...${a} />`,
};

export const Default = {};
export const JustQualified = { name: "Just qualified", args: { all: "14,402,000", mine: "2,000", share: "0.014%" } };
