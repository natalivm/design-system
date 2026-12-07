import { html } from "../../../app/vendor/htm-preact.js";
import { Share } from "../../../app/src/screens/trove.js";
import { docs } from "../figma.js";

const TREND = { Up: "up", Down: "down", None: "none" };

export default {
  title: "Trove/Share",
  parameters: {
    ...docs(
      "The player's share of the $4,000, under the Treasure Trove's header: Your share is growing! (Up, after a game), Your share is " +
        "dropping! (Down, the amount in red and the Nudge to play: others collected while the player was away) or Collect emeralds to get " +
        "your share (None, nothing collected yet). The share is in dollars: the cents big (Cents) and the next six decimals small (More), " +
        "on one baseline, so a few emeralds more or less can be seen. In the app it counts from what the player saw last to what it is now " +
        "(core/trove.js).",
      "Trove/Share",
    ),
    screen: "tt fig",
    stage: { w: 1080, h: 301 },
  },
  argTypes: {
    trend: { name: "Trend", control: "inline-radio", options: Object.keys(TREND) },
    cents: { name: "Cents", control: "text" },
    more: { name: "More", control: "text" },
    nudge: { name: "Nudge", control: "text" },
  },
  args: { trend: "Up", cents: "$0.55", more: "088831", nudge: "Others are collecting. Play to win it back!" },
  render: ({ trend, ...a }) => html`<${Share} trend=${TREND[trend]} ...${a} />`,
};

export const Growing = {};
export const Dropping = { args: { trend: "Down", cents: "$0.34", more: "432297" } };
export const NoneYet = { name: "None yet", args: { trend: "None", cents: "$0.00", more: "000000" } };
