import { html } from "../../../app/vendor/htm-preact.js";
import { Back } from "../../../app/src/screens/referral-ui.js";
import { docs } from "../figma.js";
import { page, layer, PAGE } from "./rf.js";

export default {
  title: "Referral/Back",
  parameters: {
    ...docs("Back, at the left of the header: the arrow on a disc of alpha/black 25%, over the header's blue.", "Referral/Back"),
    ...PAGE, stage: { w: 120.9, h: 120.9 },
  },
  render: () => html`<span class="sb-blue"></span><${Back} style="--x:0;--y:0;--w:120.9;--h:120.9" />`,
};

export const Default = {};
