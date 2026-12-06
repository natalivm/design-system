import { html } from "../../../app/vendor/htm-preact.js";
import { Pill } from "../../../app/src/screens/referral-ui.js";
import { docs } from "../figma.js";
import { page, layer, PAGE } from "./rf.js";

export default {
  title: "Referral/Pill",
  parameters: {
    ...docs("The word at the right of a friend's row: Earned ($20 earned, all 7 done) or Muted (Inactive).", "Referral/Pill"),
    ...PAGE,
  },
  argTypes: { tone: { name: "Tone", control: "inline-radio", options: ["Earned", "Muted"] }, label: { name: "Label", control: "text" } },
  args: { tone: "Earned", label: "$20 earned" },
  render: (a) => page(html`<div class="rf-card sb-pad sb-row"><${Pill} ...${a} /></div>`),
};

export const Earned = {};
export const Muted = { args: { tone: "Muted", label: "Inactive" } };
