import { html } from "../../../app/vendor/htm-preact.js";
import { Light } from "../../../app/src/screens/roulette-parts.js";
import { docs } from "../figma.js";

export default {
  title: "Roulette/Light",
  parameters: {
    ...docs("One of the rim's 14 lights: white in the middle, yellow at its edge, with a yellow glow. It blinks (Roulette/Rim says how).", "Roulette/Light"),
    stage: { w: 70, h: 70, dim: true },
  },
  render: () => html`<${Light} x=${20} y=${20} />`,
};

export const Default = {};
