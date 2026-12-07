import { html } from "../../../app/vendor/htm-preact.js";
import { RewardChip } from "../../../app/src/screens/first-cash-ui.js";
import { docs } from "../figma.js";

export default {
  title: "First cash out/Reward chip",
  parameters: {
    ...docs(
      "What turning notifications on pays, in the yellow chip: Size Card on the Turn on alerts card (Jakarta/Bold/42), Size Big on Earn " +
        "More With Notifications and Attention! (Jakarta/Bold/52, with its amber shadow). One component on all three, edited once.",
      "First cash out/Reward chip",
    ),
    stage: { w: 340, h: 150 },
  },
  argTypes: {
    size: { name: "Size", control: "inline-radio", options: ["Card", "Big"] },
    amount: { name: "Amount", control: "text" },
  },
  args: { size: "Card", amount: "+$0.50" },
  render: ({ size, amount }) => html`<${RewardChip} x=${20} y=${20} amount=${amount} big=${size === "Big"} />`,
};

export const Card = {};
export const Big = { args: { size: "Big" } };
