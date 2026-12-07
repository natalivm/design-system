import { html } from "../../../app/vendor/htm-preact.js";
import { ProgressBar } from "../../../app/src/screens/first-cash-ui.js";
import { docs } from "../figma.js";

export default {
  title: "First cash out/Progress bar",
  parameters: {
    ...docs(
      "The first cash out's progress bar, in two parts, each colour once on its part: the Track (purple/800) at its full length and the " +
        "Fill (green/200) as long as the cash so far, never under 6 % so a start shows. First cash out/Bar places them.",
      "First cash out/Progress bar",
    ),
    stage: { w: 580, h: 88 },
  },
  argTypes: { pct: { name: "Progress (the Bar's)", control: { type: "range", min: 0, max: 100 } } },
  args: { pct: 42 },
  render: ({ pct }) => html`<${ProgressBar} x=${20} y=${20} w=${540} h=${48} done=${pct / 100} />`,
};

export const Default = {};
export const Empty = { name: "None done", args: { pct: 0 } };
export const Full = { name: "All done", args: { pct: 100 } };
