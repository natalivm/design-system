import { html } from "../../../app/vendor/htm-preact.js";
import { Tabs } from "../../../app/src/screens/referral-ui.js";
import { docs } from "../figma.js";
import { page, layer, PAGE } from "./rf.js";

export default {
  title: "Referral/Tabs",
  parameters: {
    ...docs("The invite hub's two tabs, Invite Friends and My referrals; Reward ready puts the red pip on My referrals.", "Referral/Tabs"),
    ...PAGE,
  },
  argTypes: {
    selected: { name: "Selected", control: "inline-radio", options: ["Invite", "Referrals"] },
    ready: { name: "Reward ready", control: "boolean" },
  },
  args: { selected: "Invite", ready: false },
  render: (a) => page(html`<${Tabs} ...${a} />`),
};

export const Invite = {};
export const Referrals = { args: { selected: "Referrals", ready: true } };
