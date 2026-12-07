import { html } from "../../../app/vendor/htm-preact.js";
import { TasksCard } from "../../../app/src/screens/onboarding-ui.js";
import { onboarding } from "../../../app/src/core/onboarding.js";
import { docs } from "../figma.js";

/* The card's state is the onboarding's (core/onboarding.js): the task on show (t) and each task's status (m). Here it is made up from the
   controls; the tasks before the one on show are claimed. */
const state = (task, status, cash) => ({ card: "tasks", cash, t: task - 1, m: [0, 1, 2].map((i) => (i < task - 1 ? "claimed" : i === task - 1 ? status : "next")), busy: false, flying: false });

export default {
  title: "Onboarding/Tasks card",
  parameters: docs(
    "The tasks, one at a time, on the purple card above the Home's tiles: the title, the dots, and the task's row (its icon, what to " +
      "do, the coins and the button). GO! plays the task; Claim! claims it (after a video when one is ready), then the row turns green " +
      "with Claimed! and the next task comes in. While a task comes in, its button names it (Task 2). Cash on (the cash onboarding): " +
      "Get your $5!, each task paying cash (Onboarding/Coins with Cash on).",
    ["Onboarding/Tasks card", "Onboarding/Task row"],
  ),
  argTypes: {
    task: { name: "Task", control: "inline-radio", options: [1, 2, 3] },
    status: { name: "Status", control: "inline-radio", options: ["next", "go", "claim", "claimed"], labels: { next: "coming in (Task n)", go: "GO!", claim: "Claim!", claimed: "Claimed!" } },
    video: { name: "Video ready", control: "boolean" },
    cash: { name: "Cash", control: "boolean" },
  },
  args: { task: 1, status: "go", video: true, cash: false },
  render: ({ task, status, video, cash }) => {
    onboarding.setNoAd(!video);
    return html`<section class="hm-sec ob-sec"><${TasksCard} s=${state(task, status, cash)} /></section>`;
  },
};

export const WelcomeBonus = { name: "Task 1, the welcome bonus" };
export const PlayDomino = { name: "Task 2, GO!", args: { task: 2 } };
export const Claim = { name: "Task 2, Claim! with a video", args: { task: 2, status: "claim" } };
export const ClaimNoVideo = { name: "Task 2, Claim! with no video", args: { task: 2, status: "claim", video: false } };
export const Claimed = { name: "Task 2, Claimed!", args: { task: 2, status: "claimed" } };
export const ComingIn = { name: "Task 3, coming in", args: { task: 3, status: "next" } };
export const Cash = { name: "Cash, Task 2", args: { task: 2, cash: true } };
