import { html } from "../../../app/vendor/htm-preact.js";
import { MilestoneRow } from "../../../app/src/screens/referral-ui.js";
import { docs } from "../figma.js";
import { page, layer, PAGE } from "./rf.js";

export default {
  title: "Referral/Milestone row",
  parameters: {
    ...docs(
      "A milestone on a friend's page or the welcome bonus: the Badge, the title, the chips (Show progress: what is earned of the target; " +
        "Show streak: the days), the Reward, and Claim when it is Ready (the amber outline).",
      "Referral/Milestone row",
    ),
    ...PAGE,
  },
  argTypes: {
    title: { name: "Title", control: "text" },
    progress: { name: "Progress", control: "text" },
    streak: { name: "Streak", control: "text" },
    showProgress: { name: "Show progress", control: "boolean" },
    showStreak: { name: "Show streak", control: "boolean" },
    ready: { name: "Ready", control: "boolean" },
  },
  args: { title: "New friend earns $2", progress: "$2.10 / $2", streak: "3/7 days", showProgress: true, showStreak: false, ready: false },
  render: ({ title, progress, streak, showProgress, showStreak, ready }) => page(html`<${MilestoneRow} n="3" title=${title} state=${ready ? "Ready" : "Locked"}
    progress=${showProgress ? progress : ""} streak=${showStreak ? streak : ""} label="You get:" value="+$0.50" kind="Cash" />`),
};

export const Default = {};
export const Ready = { args: { ready: true } };
export const WithStreak = { name: "With a streak", args: { title: "New friend earns $5 + 7-day streak", progress: "$2.10 / $5", showStreak: true } };
