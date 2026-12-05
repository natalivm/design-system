import { html } from "../../../app/vendor/htm-preact.js";
import { Countdown } from "../../../app/src/ui/onboarding-parts.js";
import { FLOW } from "../../../app/src/core/onboarding-flow.js";
import { docs } from "../figma.js";

const OF = FLOW.double.time.seconds;

export default {
  title: "Onboarding/Countdown",
  parameters: {
    ...docs(`On Double Time's GET NOW!: the seconds left (${OF} to 0) in the middle and a ring that runs out with them. At 0 the boost starts as it was.`, "Onboarding/Countdown"),
    stage: { w: 206, h: 206, card: true },
  },
  argTypes: { n: { name: "Seconds", control: { type: "range", min: 0, max: OF } } },
  args: { n: OF },
  render: ({ n }) => html`<${Countdown} x=${20} y=${20} n=${n} of=${OF} />`,
};

export const Full = {};
export const Running = { name: "Running out", args: { n: 3 } };
