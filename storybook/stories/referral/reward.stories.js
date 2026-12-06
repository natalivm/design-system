import { html } from "../../../app/vendor/htm-preact.js";
import { Reward } from "../../../app/src/screens/referral-ui.js";
import { docs } from "../figma.js";
import { page, layer, PAGE } from "./rf.js";

export default {
  title: "Referral/Reward",
  parameters: {
    ...docs(
      "What a milestone pays, at the bottom of its row: Cash (teal) for the inviter, Coins (with the coin) for the welcome bonus. The " +
        "label is You get: until it is in, then You got: (cash) or Collected: (coins). It is as wide as its words.",
      "Referral/Reward",
    ),
    ...PAGE,
  },
  argTypes: {
    kind: { name: "Kind", control: "inline-radio", options: ["Cash", "Coins"] },
    label: { name: "Label", control: "text" },
    value: { name: "Value", control: "text" },
  },
  args: { kind: "Cash", label: "You get:", value: "+$0.50" },
  render: (a) => page(html`<div class="rf-card sb-pad"><${Reward} ...${a} /></div>`),
};

export const Cash = {};
export const Coins = { args: { kind: "Coins", label: "Collected:", value: "+200K" } };
