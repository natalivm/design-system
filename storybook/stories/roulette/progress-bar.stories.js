import { html } from "../../../app/vendor/htm-preact.js";
import { BAR } from "../../../app/src/screens/roulette-parts.js";
import { docs } from "../figma.js";

export default {
  title: "Roulette/Progress bar",
  parameters: {
    ...docs(
      "The Super Spin bar, in two parts, 80 tall: the Track at its full length (alpha/white 40%, so it shows on the dim) and the Fill, " +
        "as long as the count (846 x count / 10, never under 80, none at 0). Each colour lives once, on its part. Roulette/Super Spin " +
        "bar places them.",
      "Roulette/Progress bar",
    ),
    stage: { w: BAR.w, h: BAR.h, dim: true },
  },
  argTypes: { part: { name: "Part", control: "inline-radio", options: ["Track", "Fill"] } },
  args: { part: "Track" },
  render: ({ part }) => part === "Track"
    ? html`<span class="f rl-track" style=${`--x:0;--y:0;--w:${BAR.w};--h:${BAR.h}`}></span>`
    : html`<span class="f rl-fill" style=${`--x:0;--y:0;--w:${BAR.w * 0.3};--h:${BAR.h}`}></span>`,
};

export const Track = {};
export const Fill = { args: { part: "Fill" } };
