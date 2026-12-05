import { html } from "../../../app/vendor/htm-preact.js";
import { Hub } from "../../../app/src/screens/roulette-parts.js";
import { docs } from "../figma.js";

export default {
  title: "Roulette/Hub",
  parameters: {
    ...docs("The gold star in the middle of the wheel, a picture (app/assets/roulette/hub.webp). It turns with the disc.", "Roulette/Hub"),
    stage: { w: 219, h: 219, dim: true },
  },
  render: () => html`<div class="rl-disc" style="left:calc(-326.5 * var(--u));top:calc(-326.5 * var(--u))"><${Hub} /></div>`,
};

export const Default = {};
