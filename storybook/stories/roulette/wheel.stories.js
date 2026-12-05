import { html } from "../../../app/vendor/htm-preact.js";
import { Wheel, Rim, Pin, G } from "../../../app/src/screens/roulette-parts.js";
import { SECTIONS, SLICE } from "../../../app/src/core/roulette.js";
import { docs } from "../figma.js";

const names = SECTIONS.map((s, i) => `${i + 1}: ${s.prize === "cash" ? "$" + s.amount : s.prize === "spins" ? s.amount + " Spins" : s.amount}`);

export default {
  title: "Roulette/Wheel",
  parameters: {
    ...docs(
      "The disc that turns: ten Roulette/Section, clockwise from the top (2 Spins, 1000, 500, $2, 250, 3 Spins, 1000, 500, $2, 250), " +
        "each turned 36 degrees more, and the Hub in the middle. It is built from its parts, not one picture, so it can turn under the " +
        "still Rim and Pin. Under the pin is the app's, not a Figma property: the wheel turned to show that section at the top.",
      "Roulette/Wheel",
    ),
    stage: { w: 872, h: 872, dim: true },
  },
  argTypes: { at: { name: "Under the pin", control: "select", options: names } },
  args: { at: names[0] },
  render: ({ at }) => html`<${Wheel} angle=${-names.indexOf(at) * SLICE} />`,
};

export const Default = {};
export const Turned = { name: "3 Spins under the pin", args: { at: names[5] } };

// the whole wheel as the layer draws it: the Wheel, the Rim over it and the Pin on top
export const WithRim = {
  name: "With the Rim and the Pin",
  parameters: { stage: { w: G.box, h: G.box, dim: true } },
  render: ({ at }) => html`<div class="rl-wheel" style="left:0;bottom:auto;top:0"><${Wheel} angle=${-names.indexOf(at) * SLICE} /><${Rim} /><span class="rl-pinbox"><${Pin} /></span></div>`,
};
