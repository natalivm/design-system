import { html } from "../../../app/vendor/htm-preact.js";
import { SpinBar, BAR } from "../../../app/src/screens/roulette-parts.js";
import { docs } from "../figma.js";

export default {
  title: "Roulette/Super Spin bar",
  parameters: {
    ...docs(
      "The Super Spin's bar, one variant per count (Spins = 0 to 10): Roulette/Progress bar, the Track at its full 846 and the Fill as " +
        "long as the count, and the count inside it (Jakarta/Bold/52, white with a navy/600 outline). Used inside Roulette/Super Spin, " +
        "exposed on its instance, so each screen picks its count.",
      "Roulette/Super Spin bar",
    ),
    stage: { w: BAR.w, h: BAR.h, dim: true },
  },
  argTypes: { spins: { name: "Spins", control: { type: "range", min: 0, max: 10, step: 1 } } },
  args: { spins: 3 },
  render: ({ spins }) => html`<${SpinBar} spins=${spins} />`,
};

export const AFewDone = { name: "A few done, 3/10" };
export const NoneDone = { name: "None done, 0/10", args: { spins: 0 } };
export const AllDone = { name: "All done, 10/10", args: { spins: 10 } };
