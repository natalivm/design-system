import { html } from "../../../app/vendor/htm-preact.js";
import { PreviousRewards } from "../../../app/src/screens/trove.js";
import { docs } from "../figma.js";

export default {
  title: "Trove/See previous rewards",
  parameters: {
    ...docs("The last of the Treasure Trove's page: a blue pill with the chest of rewards tipped a little, and an arrow. Not built yet.", "Trove/See previous rewards"),
    screen: "tt fig",
    stage: { w: 784, h: 194 },
  },
  render: () => html`<${PreviousRewards} x=${7} y=${20} />`,
};

export const Default = {};
