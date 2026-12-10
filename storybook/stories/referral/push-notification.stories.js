import { html } from "../../../app/vendor/htm-preact.js";
import { PushNotification } from "../../../app/src/screens/referral-ui.js";
import { docs } from "../figma.js";
import { page, layer, PAGE } from "./rf.js";

export default {
  title: "Referral/Push notification",
  parameters: {
    ...docs("Reward available: a friend reached a milestone (the inviter's \"You earned $2!\", a tap opens that friend's page) or a welcome-bonus gift is ready (the invited friend's \"New gift for you!\"). The app slides Basic in at the top; Collapsed and Expanded are the phone's shade.", "Referral/Push notification"),
    ...PAGE, stage: { w: 1080, h: 640 },
  },
  argTypes: {
    layout: { name: "Layout", control: "inline-radio", options: ["Collapsed", "Expanded", "Basic"] },
    title: { name: "Title", control: "text" },
    text: { name: "Text", control: "text" },
  },
  args: { layout: "Basic", title: "💸 You earned $2!", text: "Tap to claim your reward 🤑" },
  render: (a) => layer(html`<${PushNotification} ...${a} />`),
};

export const Basic = {};
export const Collapsed = { args: { layout: "Collapsed" } };
export const Expanded = { args: { layout: "Expanded" } };
export const InvitedFriend = { name: "Invited friend", args: { title: "🎁 New gift for you!", text: "+200K 🪙 ready to claim 🚀" } };
