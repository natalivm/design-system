import { html } from "../../../app/vendor/htm-preact.js";
import { ProfilePage } from "../../../app/src/screens/help-ui.js";
import { HomeBanner } from "../../../app/src/screens/referral-ui.js";
import { docs } from "../figma.js";
import { HP, nav } from "./hp.js";

export default {
  title: "Help/Profile page",
  parameters: {
    ...docs("The Profile's page at its whole length: the head (on the screen it stays put and the rest scrolls under it), what was earned, the Referral's banner while a " +
      "friend flow is on, Ask Besty, Learn how to maximize your earnings, Application Settings and General Information, the User ID. " +
      "In Figma it is one component, an auto layout of rows: \"Profile - full length\" is an instance of it and Help/Profile screen " +
      "holds one under the tabs.", "Help/Profile page"),
    ...HP,
  },
  argTypes: {
    amount: { name: "Amount", control: "text", description: "Help/Money card: the wallet plus what was just cashed out" },
    invite: { name: "Invite banner", control: "boolean", description: "A friend flow is on: the Referral's banner under the money" },
  },
  args: { amount: "$0.15", invite: true },
};

export const Page = {
  name: "Profile - full length",
  render: ({ amount, invite }) => html`<${ProfilePage} nav=${nav} amount=${amount}
    invite=${invite ? html`<${HomeBanner} kind="Invite" label="Invite a friend, get $20 per friend. Paid in cash as they play" />` : null} />`,
};
