import { html } from "../../../app/vendor/htm-preact.js";
import { Boost } from "../../../app/src/screens/trove.js";
import { docs } from "../figma.js";

export default {
  title: "Trove/Boost",
  parameters: {
    ...docs("Under the header: a dark card with the emeralds and the more you collect, the bigger your share of the $4000.", "Trove/Boost"),
    screen: "tt fig",
    stage: { w: 1080, h: 190 },
  },
  render: () => html`<${Boost} />`,
};

export const Default = {};
