import { html } from "../../../app/vendor/htm-preact.js";
import { VideoIcon } from "../../../app/src/ui/onboarding-parts.js";
import { docs } from "../figma.js";

export default {
  title: "Onboarding/Video icon",
  parameters: {
    ...docs("After a button's label: this button plays a rewarded video first. It goes when no video is ready.", "Onboarding/Video icon"),
    stage: { w: 96, h: 77, card: true },
  },
  render: () => html`<${VideoIcon} x=${20} y=${20} />`,
};

export const Default = {};
