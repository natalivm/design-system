import { html } from "../../../app/vendor/htm-preact.js";
import { HomeBanner } from "../../../app/src/screens/referral-ui.js";
import { docs } from "../figma.js";

export default {
  title: "Referral/Home banner",
  parameters: {
    ...docs(
      "The referral on the Home, between the streak row and the 2x coins: Invite (the invitation), Friends (friends who are playing), " +
        "Claim (a reward to claim, the red Count) and Welcome (the welcome bonus of a friend's code). A tap opens the invite hub.",
      "Referral/Home banner",
    ),
    stage: { w: 1074, h: 360 },
  },
  argTypes: {
    kind: { name: "Kind", control: "inline-radio", options: ["Invite", "Friends", "Claim", "Welcome"] },
    eyebrow: { name: "Eyebrow", control: "text" },
    amount: { name: "Amount", control: "text" },
    perFriend: { name: "Per friend", control: "text" },
    caption: { name: "Caption", control: "text" },
    title: { name: "Title", control: "text" },
    text: { name: "Text", control: "text" },
    count: { name: "Count", control: "text" },
  },
  args: { kind: "Invite", eyebrow: "Invite a friend, get", amount: "$20", perFriend: "PER\nFRIEND", caption: "Paid in cash as they play", title: "1 friend is playing", text: "$0.50 earned so far. Up to $20 per friend!", count: "1" },
  render: (a) => html`<${HomeBanner} ...${a} />`,
};

export const Invite = {};
export const Friends = { args: { kind: "Friends" } };
export const Claim = { args: { kind: "Claim", title: "Claim $0.50!", text: "A friend hit a milestone. Earn up to $20 per friend!" } };
export const Welcome = { args: { kind: "Welcome", title: "Welcome bonus", text: "2/7 rewards claimed. Keep playing!" } };
