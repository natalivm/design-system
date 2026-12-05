import { html } from "../../../app/vendor/htm-preact.js";
import { Wedge, SECTION } from "../../../app/src/screens/roulette-parts.js";
import { docs } from "../figma.js";

export default {
  title: "Roulette/Wedge",
  parameters: {
    ...docs(
      "One slice of the wheel in its colour, with the gold edge along its two sides (5 px inside the slice, so two slices side by side " +
        "make one 10 px line). The colour is the only thing that changes; Roulette/Section wears one.",
      "Roulette/Wedge",
    ),
    stage: { w: SECTION.w, h: SECTION.h, dim: true },
  },
  argTypes: { colour: { name: "Colour", control: "inline-radio", options: ["Orange", "Red", "Blue", "Purple", "Green"] } },
  args: { colour: "Orange" },
  render: ({ colour }) => html`<${Wedge} colour=${colour.toLowerCase()} />`,
};

export const Orange = {};
export const Red = { args: { colour: "Red" } };
export const Blue = { args: { colour: "Blue" } };
export const Purple = { args: { colour: "Purple" } };
export const Green = { args: { colour: "Green" } };
