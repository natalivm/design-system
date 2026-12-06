import { html } from "../../../app/vendor/htm-preact.js";
import { ShareSheet } from "../../../app/src/screens/referral-ui.js";
import { docs } from "../figma.js";
import { page, layer, PAGE } from "./rf.js";

export default {
  title: "Referral/Share sheet",
  parameters: {
    ...docs(
      "The app's own share sheet, for a browser with no share menu of its own (a phone opens its own): the message, the apps (palette " +
        "colours), Copy message and Cancel.",
      "Referral/Share sheet",
    ),
    ...PAGE, stage: { w: 1080, h: 1240 },
  },
  render: () => layer(html`<div class="rf-ov bottom on"><${ShareSheet} /></div>`),
};

export const Default = {};
