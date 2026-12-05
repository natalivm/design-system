import { html } from "../../../app/vendor/htm-preact.js";
import { SuperSpin } from "../../../app/src/screens/roulette-parts.js";
import { docs } from "../figma.js";

export default {
  title: "Roulette/Super Spin",
  parameters: {
    ...docs(
      "Spin 10 times for a SUPER SPIN: the line, the Roulette/Progress bar and the count. Every spin counts; after 10/10 the next spin " +
        "starts again at 1/10. The flame is a picture (app/assets/roulette/super-spin.webp).",
      "Roulette/Super Spin",
    ),
    stage: { w: 894, h: 146, dim: true },
  },
  argTypes: { count: { name: "Count", control: { type: "range", min: 0, max: 10, step: 1 } } },
  args: { count: 3 },
  render: ({ count }) => html`<${SuperSpin} count=${count} />`,
};

export const AFewDone = { name: "A few done, 3/10" };
export const NoneDone = { name: "None done, 0/10", args: { count: 0 } };
export const AllDone = { name: "All done, 10/10", args: { count: 10 } };
