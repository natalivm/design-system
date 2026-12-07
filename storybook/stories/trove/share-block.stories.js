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
        "emeralds sparkle (the app's animation). Your share is Trove/Share box, nested and exposed, with its Share and Trend: while " +
        "the share counts on the page, which way it goes, an arrow before it and its box ringed in the arrow's colour, green up as " +
        "the player's own emeralds come in, pink down when others collected meanwhile (on the page they come and go with the count).",
      ["Trove/Share block", "Trove/Share box"],
    ),
    screen: "tt fig",
    stage: { w: 853, h: 331 },
  },
  argTypes: {
    all: { name: "All", control: "text" },
    mine: { name: "Mine", control: "text" },
    share: { name: "Share (Share box)", control: "text" },
    trend: { name: "Trend (Share box)", control: "inline-radio", options: ["None", "Up", "Down"] },
  },
  args: { all: "22,000,000", mine: "3,080", share: "0.014%", trend: "None" },
  render: ({ trend, ...a }) => html`<${ShareBlock} ...${a} trend=${trend === "None" ? null : trend.toLowerCase()} />`,
};

export const Default = {};
export const JustQualified = { name: "Just qualified", args: { all: "14,402,000", mine: "2,000", share: "0.014%" } };
export const GoingUp = { name: "Going up", args: { all: "14,479,556", mine: "3,080", share: "0.021%", trend: "Up" } };
export const GoingDown = { name: "Going down", args: { all: "14,344,999", mine: "2,750", share: "0.019%", trend: "Down" } };
