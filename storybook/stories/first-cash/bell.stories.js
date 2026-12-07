import { html } from "../../../app/vendor/htm-preact.js";
import { Bell } from "../../../app/src/screens/first-cash-ui.js";
import { docs } from "../figma.js";

export default {
  title: "First cash out/Bell",
  parameters: {
    ...docs(
      "The bell of the notifications ask: Look Gold (yellow, its clapper amber, with a shadow) on the Turn on alerts card, where it rings " +
        "now and then, and on Earn More With Notifications; Look Phone (the phone's blue, flat) on the phone's own ask.",
      "First cash out/Bell",
    ),
    stage: { w: 124, h: 124 },
  },
  argTypes: { look: { name: "Look", control: "inline-radio", options: ["Gold", "Phone"] } },
  args: { look: "Gold" },
  render: ({ look }) => html`<${Bell} x=${20} y=${20} w=${84} look=${look.toLowerCase()} />`,
};

export const Gold = {};
export const Phone = { args: { look: "Phone" } };
