import { html } from "../../../app/vendor/htm-preact.js";
import { Coins } from "../../../app/src/ui/onboarding-parts.js";
import { docs } from "../figma.js";

export default {
  title: "Onboarding/Coins",
  parameters: {
    ...docs(
      "Coins, in one format everywhere: the number (Plus Jakarta Sans Bold 60, navy), then the Home's coin, 24 apart. On a task row " +
        "and on Mission complete's pill.",
      "Onboarding/Coins",
    ),
    stage: { w: 300, h: 135 },
  },
  argTypes: { n: { name: "Amount", control: "text" } },
  args: { n: "1000" },
  render: ({ n }) => html`<${Coins} x=${20} y=${20} n=${n} />`,
};

export const Default = {};
