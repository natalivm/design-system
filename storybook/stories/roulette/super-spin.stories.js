import { html } from "../../../app/vendor/htm-preact.js";
import { SuperSpin } from "../../../app/src/screens/roulette-parts.js";
import { docs } from "../figma.js";

export default {
  title: "Roulette/Super Spin",
  parameters: {
    ...docs(
      "Spin 10 times for a SUPER SPIN (Jakarta/Medium/48, SUPER SPIN in amber), its Bar (Roulette/Super Spin bar, exposed: Spins is " +
        "the count) and the flame, a picture (app/assets/roulette/super-spin.webp). Every spin counts; after 10/10 the next spin starts " +
        "again at 1/10.",
      ["Roulette/Super Spin", "Roulette/Super Spin bar"],
    ),
    stage: { w: 894, h: 206, dim: true },
  },
  argTypes: { count: { name: "Spins", control: { type: "range", min: 0, max: 10, step: 1 } } },
  args: { count: 3 },
  render: ({ count }) => html`<${SuperSpin} count=${count} />`,
};

export const AFewDone = { name: "A few done, 3/10" };
export const NoneDone = { name: "None done, 0/10", args: { count: 0 } };
export const AllDone = { name: "All done, 10/10", args: { count: 10 } };
