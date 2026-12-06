import { html } from "../../../app/vendor/htm-preact.js";
import { EmptyState } from "../../../app/src/screens/referral-ui.js";
import { docs } from "../figma.js";
import { page, layer, PAGE } from "./rf.js";

export default {
  title: "Referral/Empty state",
  parameters: {
    ...docs("My referrals with no friend yet: the fox with the phone, the title and what to do.", "Referral/Empty state"),
    ...PAGE,
  },
  argTypes: { title: { name: "Title", control: "text" }, text: { name: "Text", control: "text" } },
  args: { title: "No friends yet", text: "Share your code. When a friend joins and plays, they show up here and you earn up to $20 each." },
  render: (a) => page(html`<${EmptyState} ...${a} />`),
};

export const Default = {};
