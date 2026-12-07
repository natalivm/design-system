import { html } from "../../../app/vendor/htm-preact.js";
import { UnlockedPopup } from "../../../app/src/screens/first-cash-ui.js";
import { docs } from "../figma.js";

export default {
  title: "First cash out/Unlocked popup",
  parameters: {
    ...docs(
      "CONGRATS!, when the cash reaches $10, and again each time the app opens until the first cash out is made: the fox with the money " +
        "(a picture) over the blue card, the amount, Cash Out Now! (the Cash out sheet) and Tap to continue (a tap anywhere else too).",
      "First cash out/Unlocked popup",
    ),
    frame: "screen",
    layout: "padded",
  },
  argTypes: { amount: { name: "Amount", control: "text" } },
  args: { amount: "$10.15" },
  render: ({ amount }) => html`<${UnlockedPopup} amount=${amount} onCashOut=${() => {}} onContinue=${() => {}} />`,
};

export const Default = {};
