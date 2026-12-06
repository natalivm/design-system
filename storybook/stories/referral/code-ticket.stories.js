import { html } from "../../../app/vendor/htm-preact.js";
import { CodeTicket } from "../../../app/src/screens/referral-ui.js";
import { docs } from "../figma.js";
import { page, layer, PAGE } from "./rf.js";

export default {
  title: "Referral/Code ticket",
  parameters: {
    ...docs("Your invite code at the bottom of the Hub card, with the copy disc; a tap copies it.", "Referral/Code ticket"),
    ...PAGE,
  },
  argTypes: { code: { name: "Code", control: "text" } },
  args: { code: "7K2Q-X9PM" },
  render: ({ code }) => page(html`<${CodeTicket} code=${code} />`),
};

export const Default = {};
