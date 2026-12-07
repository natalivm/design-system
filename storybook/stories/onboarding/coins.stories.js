import { html } from "../../../app/vendor/htm-preact.js";
import { Coins } from "../../../app/src/ui/onboarding-parts.js";
import { docs } from "../figma.js";

export default {
  title: "Onboarding/Coins",
  parameters: {
    ...docs(
      "Coins, in one format everywhere: the number (Plus Jakarta Sans Bold 60, navy), then the Home's coin (Onboarding/Coin, a picture), " +
        "24 apart. On a task row and on Mission complete's pill. A claim flies coins from there to the balance (Onboarding/Flying coins): " +
        "the app flies its own, as every claim on the Home does. Icon Cash (the cash onboarding, Onboarding/Cash): the amount in " +
        "dollars and the Home's bills in the coin's footprint; a claim flies the bills to the first cash out's bar.",
      ["Onboarding/Coins", "Onboarding/Coin", "Onboarding/Cash", "Onboarding/Flying coins"],
    ),
    stage: { w: 300, h: 135 },
  },
  argTypes: { n: { name: "Amount", control: "text" }, icon: { name: "Icon", control: "inline-radio", options: ["Coin", "Cash"] } },
  args: { n: "1000", icon: "Coin" },
  render: ({ n, icon }) => html`<${Coins} x=${20} y=${20} n=${n} cash=${icon === "Cash"} />`,
};

export const Default = {};
export const Cash = { args: { n: "$0.30", icon: "Cash" } };
