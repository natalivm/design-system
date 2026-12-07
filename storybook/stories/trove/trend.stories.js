import { html } from "../../../app/vendor/htm-preact.js";
import { TrendArrow } from "../../../app/src/screens/trove.js";
import { docs } from "../figma.js";

export default {
  title: "Trove/Trend",
  parameters: {
    ...docs(
      "Which way the player's share has gone while it counts on the Treasure Trove page: an arrow, green up as their own emeralds " +
        "come in, pink down when others collected meanwhile; None, no arrow. On the page it pops in as the count starts and fades a " +
        "moment after (the app's animation). Outline: the big numbers' navy outline, for the one before the header's share " +
        "(Trove/Info, Show = Share); the one in Your share's box (Trove/Share box) has none.",
      "Trove/Trend",
    ),
    screen: "tt fig",
    stage: { w: 54, h: 64.8 },
  },
  argTypes: {
    trend: { name: "Trend", control: "inline-radio", options: ["None", "Up", "Down"] },
    outline: { name: "Outline", control: "boolean" },
  },
  args: { trend: "Up", outline: false },
  render: ({ trend, outline }) => html`<${TrendArrow} trend=${trend === "None" ? null : trend.toLowerCase()} outline=${outline} />`,
};

export const Up = {};
export const Down = { args: { trend: "Down" } };
export const UpOutlined = { name: "Up, outlined", args: { outline: true } };
export const DownOutlined = { name: "Down, outlined", args: { trend: "Down", outline: true } };
