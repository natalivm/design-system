import { html } from "../../../app/vendor/htm-preact.js";
import { FriendRow } from "../../../app/src/screens/referral-ui.js";
import { docs } from "../figma.js";
import { page, layer, PAGE } from "./rf.js";

const states = ["done", "done", "ready", "", "", "", ""];

export default {
  title: "Referral/Friend row",
  parameters: {
    ...docs(
      "A friend on My referrals: the Avatar, the name and how they are doing, then Claim (a reward is ready) or a Pill, the Chevron, " +
        "and their 7 Segments. A tap opens the friend's page.",
      "Referral/Friend row",
    ),
    ...PAGE,
  },
  argTypes: {
    name: { name: "Name", control: "text" },
    status: { name: "Status", control: "text" },
    claim: { name: "Claim", control: "boolean" },
    pill: { name: "Pill", control: "boolean" },
    chevron: { name: "Chevron", control: "boolean" },
  },
  args: { name: "Friend #1", status: "Joined 3 days ago · 2/7", claim: false, pill: false, chevron: true },
  render: ({ claim, pill, ...a }) => page(html`<${FriendRow} n="1" ...${a} claim=${claim ? "Claim $0.50" : ""} pill=${pill ? { label: "$20 earned" } : null} states=${states} />`),
};

export const Default = {};
export const RewardReady = { name: "Reward ready", args: { claim: true } };
export const AllDone = { name: "All done", args: { pill: true, status: "All done · 7/7" } };
