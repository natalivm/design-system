import { html } from "../../../app/vendor/htm-preact.js";
import { NotifyPopup } from "../../../app/src/screens/first-cash-ui.js";
import { docs } from "../figma.js";

export default {
  title: "First cash out/Notifications popup",
  parameters: {
    ...docs(
      "Earn More With Notifications, in cash: after the coach on the bar in the cash onboarding, and from the Turn on alerts card. The fox " +
        "with the phone (a picture), the bell, what it pays, why, Turn on & Get and the X. Turn on: the phone asks (First cash out/Phone " +
        "ask), or, when it was told no before, Attention!. The X: no cash.",
      ["First cash out/Notifications popup", "First cash out/Reward chip"],
    ),
    frame: "screen",
    layout: "padded",
  },
  argTypes: { amount: { name: "Amount", control: "text" } },
  args: { amount: "$0.50" },
  render: ({ amount }) => html`<${NotifyPopup} amount=${amount} onTurnOn=${() => {}} onClose=${() => {}} />`,
};

export const Default = {};
