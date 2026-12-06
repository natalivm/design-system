import { html } from "../../../app/vendor/htm-preact.js";
import { Badge } from "../../../app/src/screens/referral-ui.js";
import { docs } from "../figma.js";
import { page, layer, PAGE } from "./rf.js";

export default {
  title: "Referral/Badge",
  parameters: {
    ...docs("A milestone's number at the left of its row: Locked, Ready (amber, claim it) or Done (the check).", "Referral/Badge"),
    ...PAGE,
  },
  argTypes: { state: { name: "State", control: "inline-radio", options: ["Done", "Ready", "Locked"] }, n: { name: "Number", control: "text" } },
  args: { state: "Locked", n: "3" },
  render: (a) => page(html`<div class="rf-card sb-pad sb-row"><${Badge} ...${a} /></div>`),
};

export const Locked = {};
export const Ready = { args: { state: "Ready" } };
export const Done = { args: { state: "Done" } };
