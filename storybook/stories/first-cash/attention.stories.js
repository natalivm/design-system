import { html } from "../../../app/vendor/htm-preact.js";
import { Attention } from "../../../app/src/screens/first-cash-ui.js";
import { docs } from "../figma.js";

export default {
  title: "First cash out/Attention",
  parameters: {
    ...docs(
      "Attention!, when the player taps Turn on & Get after telling the phone no: the phone will not ask again, so the way is its " +
        "settings. In cash it has the reward line. Open Settings: the settings open, the player turns notifications on and comes back, " +
        "and the cash lands. The X: no cash.",
      ["First cash out/Attention", "First cash out/Reward chip"],
    ),
    frame: "screen",
    layout: "padded",
  },
  argTypes: { amount: { name: "Amount", control: "text" } },
  args: { amount: "$0.50" },
  render: ({ amount }) => html`<${Attention} amount=${amount} onSettings=${() => {}} onClose=${() => {}} />`,
};

export const Default = {};
