import { html } from "../../../app/vendor/htm-preact.js";
import { Note } from "../../../app/src/screens/referral-ui.js";
import { docs } from "../figma.js";
import { page, layer, PAGE } from "./rf.js";

export default {
  title: "Referral/Note",
  parameters: {
    ...docs("The line under the milestones: where the rewards go.", "Referral/Note"),
    ...PAGE,
  },
  argTypes: { text: { name: "Text", control: "text" } },
  args: { text: "Cash rewards go straight to your Money Balance." },
  render: (a) => page(html`<${Note} ...${a} />`),
};

export const Default = {};
