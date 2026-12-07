import { html } from "../../../app/vendor/htm-preact.js";
import { Home } from "../../../app/src/screens/home.js";
import { home, BOOSTS } from "../../../app/src/core/home.js";
import { docs } from "../figma.js";

// the parts open other screens in the app; here they do nothing
const nav = { go() {}, back() {}, replace() {} };

export default {
  title: "Home/Screen",
  parameters: {
    ...docs(
      "The Home on the phone: the top strip, the Home's page scrolling under it (Home/Page) and the tabs over the foot. In Figma it is " +
        "one component, which \"Home screen\" and \"Home screen - Convert sooner\" are instances of, as are the Home under the Referral's " +
        "Home frames (with the invite banner on) and under the Cash Roulette; Convert sooner and Invite banner are set on its Home/Page. " +
        "Here it is the app's own Home, so what shows follows the player: Convert sooner while a player of a week has a boost left.",
      "Home/Screen",
    ),
    frame: "screen",
    ratio: 2394 / 1074,
  },
  argTypes: {
    sooner: { name: "Convert sooner", control: "boolean", description: "A boost left (the Home keeps how many: core/home.js)" },
  },
  args: { sooner: false },
  render: ({ sooner }) => {
    home.setBoosts(sooner ? BOOSTS : 0);
    return html`<${Home} nav=${nav} ask=${false} />`;
  },
};

export const Default = { name: "Home screen" };
export const ConvertSooner = { name: "Home screen - Convert sooner", args: { sooner: true } };
