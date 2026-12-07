import { html } from "../../../app/vendor/htm-preact.js";
import { InlineMessage, bold } from "../../../app/src/screens/cashout-ui.js";
import { FLOW } from "../../../app/src/core/cashout-flow.js";
import { docs } from "../figma.js";

export default {
  title: "Cash out/InlineMessage",
  parameters: {
    ...docs(
      "A line on the Cash out sheet with its mark. Tone Danger: the Limit message of the Earned sheet at the cap (Icon/Alert). Tone " +
        "Info: the Locked sheet's, under the first cash out's $10, what is left in bold (Icon = Icon/Lock). Icon/Info is the alert's " +
        "mark in the ink.",
      "InlineMessage",
    ),
    points: { w: 361 },
  },
  argTypes: {
    tone: { name: "Tone", control: "inline-radio", options: ["Danger", "Info"] },
    icon: { name: "Icon", control: "inline-radio", options: ["Icon/Alert", "Icon/Info", "Icon/Lock"] },
  },
  args: { tone: "Info", icon: "Icon/Lock" },
  render: ({ tone, icon }) => html`<${InlineMessage} tone=${tone.toLowerCase()} icon=${icon.slice(5).toLowerCase()}>${tone === "Danger"
    ? FLOW.limit : bold(FLOW.first.left.replace("{left}", "$5.00"))}</${InlineMessage}>`,
};

export const Locked = { name: "Info, the lock" };
export const Limit = { name: "Danger, the limit", args: { tone: "Danger", icon: "Icon/Alert" } };
