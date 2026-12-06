import { html } from "../../../app/vendor/htm-preact.js";
import { PassCard } from "../../../app/src/screens/referral-ui.js";
import { docs } from "../figma.js";
import { page, layer, PAGE } from "./rf.js";

export default {
  title: "Referral/Pass card",
  parameters: {
    ...docs(
      "The top of a friend's page (Friend: the Avatar, who they are, Earn up to) and of the welcome bonus (Welcome: the gift, the " +
        "Count). Show progress adds the Label, Earned, the Progress bar, the Goal (Show goal; Ready makes it the green line that says " +
        "to claim) and the Note.",
      "Referral/Pass card",
    ),
    ...PAGE,
  },
  argTypes: {
    kind: { name: "Kind", control: "inline-radio", options: ["Friend", "Welcome"] },
    showProgress: { name: "Show progress", control: "boolean" },
    name: { name: "Name", control: "text" },
    joined: { name: "Joined", control: "text" },
    upto: { name: "Earn up to", control: "text" },
    count: { name: "Count", control: "text" },
    label: { name: "Label", control: "text" },
    earned: { name: "Earned", control: "text" },
    goal: { name: "Goal", control: "text" },
    note: { name: "Note", control: "text" },
    showGoal: { name: "Show goal", control: "boolean" },
    ready: { name: "Ready", control: "boolean" },
  },
  args: {
    kind: "Friend", showProgress: true, name: "Friend #1", joined: "Joined with your code 3 days ago", upto: "$20", count: "2/7 claimed",
    label: "Your friend earned since joining", earned: "$2.10", goal: "$0.90 to go until $3", note: "Only money earned after joining counts", showGoal: true, ready: false,
  },
  render: ({ showProgress, label, earned, goal, note, showGoal, ready, ...a }) => page(html`<${PassCard} ...${a}
    progress=${showProgress && { label, earned, pct: 70, goal: showGoal ? (ready ? "A reward is ready. Claim it below!" : goal) : "", ready, note }} />`),
};

export const Friend = {};
export const Welcome = { args: { kind: "Welcome", name: "Your welcome bonus", label: "Earned since you joined", earned: "$0.22", goal: "$1.78 to go until $2", note: "Only money earned after you used the code counts" } };
export const RewardReady = { name: "Reward ready", args: { ready: true } };
