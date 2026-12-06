import { html } from "../../../app/vendor/htm-preact.js";
import { HomePage } from "../../../app/src/screens/home.js";
import { HomeBanner } from "../../../app/src/screens/referral-ui.js";
import { BOOSTS } from "../../../app/src/core/home.js";
import { docs } from "../figma.js";

// the parts open other screens in the app; here they do nothing
const nav = { go() {}, back() {}, replace() {} };

export default {
  title: "Home/Page",
  parameters: {
    ...docs(
      "The Home's page, the part that scrolls under the top strip, at its whole length: Convert sooner, the event banner, the Streak " +
        "and Double your coins, the Referral's banner, Watch & Earn, the three tiles, the ad, Keep Playing, the games and the offer wall. " +
        "In Figma it is one component, an auto layout of rows (each part's gap above it as top padding, its left offset as left " +
        "padding): \"Home screen - full length\" is an instance of it, and Home/Screen holds one under the top strip, so moving a part " +
        "there moves it on every Home (the screens, the Referral's and the Cash Roulette's). The banner sits 22 under the top strip, " +
        "10 under Convert sooner.",
      "Home/Page",
    ),
    screen: "sb-page",
  },
  argTypes: {
    sooner: { name: "Convert sooner", control: "boolean", description: "A player of a week with a boost left: the bar under the top strip" },
    invite: { name: "Invite banner", control: "boolean", description: "A friend flow is on: the Referral's banner under the Streak row" },
  },
  args: { sooner: false, invite: false },
  render: ({ sooner, invite }) => html`<div class="hm-scroll">
    <${HomePage} nav=${nav} sooner=${sooner ? BOOSTS : 0}
      invite=${invite ? html`<${HomeBanner} kind="Invite" label="Invite a friend, get $20 per friend. Paid in cash as they play" />` : null} />
  </div>`,
};

export const Default = { name: "Home screen - full length" };
export const ConvertSooner = { name: "Convert sooner", args: { sooner: true } };
export const InviteBanner = { name: "Invite banner", args: { invite: true } };
