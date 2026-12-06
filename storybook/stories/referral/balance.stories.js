import { html } from "../../../app/vendor/htm-preact.js";
import { Balance } from "../../../app/src/screens/referral-ui.js";
import { docs } from "../figma.js";
import { PAGE } from "./rf.js";

export default {
  title: "Referral/Balance",
  parameters: {
    ...docs(
      "The coins by Back, on alpha/black 25%: in Referral/Header (Show balance, the welcome bonus, where its gifts fly to) and over the " +
        "dim when a code is accepted, where the +200K fly to and count up.",
      "Referral/Balance",
    ),
    ...PAGE, stage: { w: 340, h: 120 },
  },
  argTypes: { balance: { name: "Balance", control: "text" } },
  args: { balance: "236,378" },
  render: ({ balance }) => html`<span class="sb-blue"></span><${Balance} coins=${balance} style="left:calc(16 * var(--u));top:calc(16 * var(--u))" />`,
};

export const Default = {};
