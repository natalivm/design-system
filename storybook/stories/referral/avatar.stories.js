import { html } from "../../../app/vendor/htm-preact.js";
import { Avatar } from "../../../app/src/screens/referral-ui.js";
import { docs } from "../figma.js";
import { page, layer, PAGE } from "./rf.js";

export default {
  title: "Referral/Avatar",
  parameters: {
    ...docs("A friend's number on a disc: Default while they play, Done once all 7 are in, Inactive when they have stopped.", "Referral/Avatar"),
    ...PAGE,
  },
  argTypes: { tone: { name: "Tone", control: "inline-radio", options: ["Default", "Done", "Inactive"] }, n: { name: "Number", control: "text" } },
  args: { tone: "Default", n: "1" },
  render: (a) => page(html`<div class="rf-card sb-pad sb-row"><${Avatar} ...${a} /></div>`),
};

export const Default = {};
export const Done = { args: { tone: "Done" } };
export const Inactive = { args: { tone: "Inactive" } };
