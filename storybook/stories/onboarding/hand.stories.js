import { html } from "../../../app/vendor/htm-preact.js";
import { Hand } from "../../../app/src/ui/onboarding-parts.js";
import { docs } from "../figma.js";

export default {
  title: "Onboarding/Hand",
  parameters: {
    ...docs("The hand that points at the button to press while the coach lights a card, tapping on a loop (a picture). None of it moves with reduced motion.", "Onboarding/Hand"),
    stage: { w: 257, h: 257, dim: true },
  },
  render: () => html`<${Hand} />`,
};

export const Default = {};
