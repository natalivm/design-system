import { html } from "../../../app/vendor/htm-preact.js";
import { EmeraldBox } from "../../../app/src/screens/trove.js";
import { docs } from "../figma.js";

export default {
  title: "Trove/Emerald Box",
  parameters: {
    ...docs(
      "The mystery box of the Treasure Trove, on the page's dark green: how many are open, what it is, and Open (a video). When the page is in place the box drops " +
        "in and bounces, then every few seconds it rattles and hops with a pink glow, and Open lights up. Opening it is not built yet.",
      "Trove/Emerald Box",
    ),
    screen: "tt fig go",
    stage: { w: 1080, h: 500 },
  },
  render: () => html`<${EmeraldBox} />`,
};

export const Default = {};
