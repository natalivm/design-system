import { html } from "../../../app/vendor/htm-preact.js";
import { ShareBox } from "../../../app/src/screens/trove.js";
import { docs } from "../figma.js";

export default {
  title: "Trove/Share box",
  parameters: {
    ...docs(
      "Your share in the Grow your share block (Trove/Share block, nested in it and exposed on it): the player's share of everything " +
        "collected, as a percentage, on its box. Trend: while the share counts on the page, which way it goes, the arrow before it " +
        "(Trove/Trend, the two centred together) and the box ringed in the arrow's colour, green up as the player's own emeralds " +
        "come in, pink down when others collected meanwhile.",
      "Trove/Share box",
    ),
    screen: "tt fig",
    stage: { w: 214, h: 72 },
  },
  argTypes: {
    share: { name: "Share", control: "text" },
    trend: { name: "Trend", control: "inline-radio", options: ["None", "Up", "Down"] },
  },
  args: { share: "0.014%", trend: "None" },
  render: ({ trend, ...a }) => html`<${ShareBox} ...${a} trend=${trend === "None" ? null : trend.toLowerCase()} />`,
};

export const Default = {};
export const GoingUp = { name: "Going up", args: { share: "0.021%", trend: "Up" } };
export const GoingDown = { name: "Going down", args: { share: "0.019%", trend: "Down" } };
