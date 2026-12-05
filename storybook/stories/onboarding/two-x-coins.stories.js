import { html } from "../../../app/vendor/htm-preact.js";
import { TwoX } from "../../../app/src/ui/onboarding-parts.js";
import { docs } from "../figma.js";

export default {
  title: "Onboarding/2X coins",
  parameters: {
    ...docs("2X COINS, on Baloo/Regular/72, in its Figma box (113 tall): the 2X gold with its hard shadow, COINS white.", "Onboarding/2X coins"),
    stage: { w: 390, h: 153, card: true },
  },
  render: () => html`<${TwoX} x=${20} y=${20} />`,
};

export const Default = {};
