import { html } from "../../../app/vendor/htm-preact.js";
import { HubCard } from "../../../app/src/screens/referral-ui.js";
import { docs } from "../figma.js";
import { page, layer, PAGE } from "./rf.js";

export default {
  title: "Referral/Hub card",
  parameters: {
    ...docs("The top of the invite hub: what a friend is worth to you, what they get, and your Code ticket.", "Referral/Hub card"),
    ...PAGE,
  },
  argTypes: {
    amount: { name: "Amount", control: "text" },
    subtitle: { name: "Subtitle", control: "text" },
    friendGets: { name: "Friend gets", control: "text" },
  },
  args: { amount: "$20", subtitle: "per friend through 7 milestones", friendGets: "2,000,000" },
  render: (a) => page(html`<${HubCard} ...${a} />`),
};

export const Default = {};
