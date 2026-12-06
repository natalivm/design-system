import { html } from "../../../app/vendor/htm-preact.js";
import { PushNotification } from "../../../app/src/screens/referral-ui.js";
import { docs } from "../figma.js";
import { page, layer, PAGE } from "./rf.js";

export default {
  title: "Referral/Push notification",
  parameters: {
    ...docs("A friend reached a milestone: the notification slides in at the top; a tap opens that friend's page.", "Referral/Push notification"),
    ...PAGE, stage: { w: 1080, h: 420 },
  },
  argTypes: { message: { name: "Message", control: "text" } },
  args: { message: "Your friend reached milestone 3. Claim $0.50 now." },
  render: (a) => layer(html`<${PushNotification} ...${a} />`),
};

export const Default = {};
