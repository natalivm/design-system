import { html } from "../../../app/vendor/htm-preact.js";
import { NextLine } from "../../../app/src/ui/onboarding-parts.js";
import { FLOW } from "../../../app/src/core/onboarding-flow.js";
import { docs } from "../figma.js";

export default {
  title: "First cash out/Next line",
  parameters: {
    ...docs(
      "The line at the foot of the cash onboarding's coach on the bar, over the dim, white on Jakarta/Bold/42: a tap anywhere goes on " +
        "(to Earn More With Notifications). The words are the flow's (cash.next in design-system/onboarding-flow.json).",
      "First cash out/Next line",
    ),
    stage: { w: 1074, h: 113, dim: true },
  },
  argTypes: { line: { name: "Line", control: "text" } },
  args: { line: FLOW.cash.next },
  render: ({ line }) => html`<div class="ob-layer"><${NextLine} y=${30} line=${line} /></div>`,
};

export const Default = {};
