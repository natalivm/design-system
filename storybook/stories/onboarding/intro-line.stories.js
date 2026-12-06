import { html } from "../../../app/vendor/htm-preact.js";
import { CoachLine } from "../../../app/src/ui/onboarding-parts.js";
import { FLOW } from "../../../app/src/core/onboarding-flow.js";
import { docs } from "../figma.js";

export default {
  title: "Onboarding/Intro line",
  parameters: {
    ...docs(
      "The coach's line during the 1, 2, 3, over the big tasks card: Jakarta/Bold/60, white with a black stroke, its accent words in " +
        "green (coach.intro in design-system/onboarding-flow.json).",
      "Onboarding/Intro line",
    ),
    stage: { w: 1074, h: 260, dim: true },
  },
  render: () => html`<${CoachLine} line=${FLOW.coach.intro} intro top=${210} />`,
};

export const Default = {};
