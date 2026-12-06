import { html } from "../../../app/vendor/htm-preact.js";
import { EarningsCard } from "../../../app/src/screens/referral-ui.js";
import { docs } from "../figma.js";
import { page, layer, PAGE } from "./rf.js";

export default {
  title: "Referral/Earnings card",
  parameters: {
    ...docs("My referral earnings, at the top of My referrals: the cash and the coins your friends have brought in.", "Referral/Earnings card"),
    ...PAGE,
  },
  argTypes: { cash: { name: "Cash", control: "text" }, coins: { name: "Coins", control: "text" } },
  args: { cash: "$0.00", coins: "75K" },
  render: (a) => page(html`<${EarningsCard} ...${a} />`),
};

export const Default = {};
