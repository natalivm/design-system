import { html } from "../../../app/vendor/htm-preact.js";
import { docs } from "../figma.js";

export default {
  title: "Roulette/Dim",
  parameters: {
    ...docs("The dim over the Home behind the Cash Roulette: palette alpha/black 75%.", "Roulette/Dim"),
    stage: { w: 1080, h: 600 },
  },
  render: () => html`<div class="rl-dim"></div>`,
};

export const Default = {};
