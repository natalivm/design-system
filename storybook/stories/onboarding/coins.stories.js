import { html } from "../../../app/vendor/htm-preact.js";
import { Coins } from "../../../app/src/ui/onboarding-parts.js";
import { docs } from "../figma.js";

export default {
  title: "Onboarding/Coins",
  parameters: {
    ...docs(
      "Coins, in one format everywhere: the number (Plus Jakarta Sans Bold 60, navy), then the Home's coin (Onboarding/Coin, a picture), " +
        "24 apart. On a task row and on Mission complete's pill. A claim flies coins from there to the balance (Onboarding/Flying coins): " +
        "the app flies its own, as every claim on the Home does.",
      ["Onboarding/Coins", "Onboarding/Coin", "Onboarding/Flying coins"],
    ),
    stage: { w: 300, h: 135 },
  },
  argTypes: { n: { name: "Amount", control: "text" } },
  args: { n: "1000" },
  render: ({ n }) => html`<${Coins} x=${20} y=${20} n=${n} />`,
};

export const Default = {};
