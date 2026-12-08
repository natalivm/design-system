import { html } from "../../../app/vendor/htm-preact.js";
import { Profile } from "../../../app/src/screens/help-ui.js";
import { docs } from "../figma.js";
import { HP, nav } from "./hp.js";

export default {
  title: "Help/Profile screen",
  parameters: {
    ...docs("The Profile tab: its page (Help/Profile page) over the tabs (Tab bar, Current=Profile), its head staying put and the " +
      "rest scrolling under it. In Figma \"Profile\" is " +
      "an instance of this component. What was earned is the wallet plus what was just cashed out; the Referral's banner shows while a " +
      "friend flow is on, as on the Home.", ["Help/Profile screen", "Tab bar / Current=Profile"]),
    ...HP, frame: "screen", ratio: 2337 / 1080,
  },
};

export const Screen = { name: "Profile", render: () => html`<${Profile} nav=${nav} />` };
