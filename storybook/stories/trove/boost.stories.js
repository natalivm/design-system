import { html } from "../../../app/vendor/htm-preact.js";
import { Boost } from "../../../app/src/screens/trove.js";
import { docs } from "../figma.js";

export default {
  title: "Trove/Boost",
  parameters: {
    ...docs("Play games to get more emeralds, over the green band of the $4000 and the crystal ball: the games follow it on the page.", "Trove/Boost"),
    screen: "tt fig",
    stage: { w: 1080, h: 459 },
  },
  render: () => html`<${Boost} />`,
};

export const Default = {};
