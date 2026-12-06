import { html } from "../../../app/vendor/htm-preact.js";
import { HowItWorks } from "../../../app/src/screens/referral-ui.js";
import { docs } from "../figma.js";
import { page, layer, PAGE } from "./rf.js";

export default {
  title: "Referral/How it works",
  parameters: {
    ...docs("The rules, from the header's \u201ci\u201d: the white card with the purple head, five rows and Got it.", "Referral/How it works"),
    ...PAGE, stage: { w: 1080, h: 1560 },
  },
  render: () => layer(html`<div class="pp-scrim on"><${HowItWorks} /></div>`),
};

export const Default = {};
