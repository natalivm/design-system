import { html } from "../../../app/vendor/htm-preact.js";
import { WaitLine } from "../../../app/src/ui/onboarding-parts.js";
import { FLOW } from "../../../app/src/core/onboarding-flow.js";
import { docs } from "../figma.js";

export default {
  title: "Onboarding/Wait line",
  parameters: {
    ...docs(
      "A wait over the dim (alpha/black 90%), its line on Jakarta/Bold/52: the game opening in the App Store after a task's GO!, or a " +
        "rewarded video playing after a Claim! with the video icon. The Cash Roulette's Spin it! with the video icon shows it too, " +
        "while its video plays, before the wheel turns.",
      "Onboarding/Wait line",
    ),
    stage: { w: 1080, h: 600 },
  },
  argTypes: { line: { name: "Line", control: "text" } },
  args: { line: FLOW.video.title },
  render: ({ line }) => html`<${WaitLine} line=${line} />`,
};

export const RewardedVideo = { name: "Rewarded video" };
export const AppStore = { name: "App Store", args: { line: "Opening Domino in the App Store…" } };
