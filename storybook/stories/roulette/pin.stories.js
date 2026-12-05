import { html } from "../../../app/vendor/htm-preact.js";
import { Pin } from "../../../app/src/screens/roulette-parts.js";
import { docs } from "../figma.js";

export default {
  title: "Roulette/Pin",
  parameters: {
    ...docs("The pin at the top of the wheel: the section under it is the one that won. In the app it gives a little as each section's edge goes by.", "Roulette/Pin"),
    stage: { w: 150, h: 198, dim: true },
  },
  render: () => html`<span class="rl-pinbox" style="left:calc(20 * var(--u));top:calc(20 * var(--u))"><${Pin} /></span>`,
};

export const Default = {};
