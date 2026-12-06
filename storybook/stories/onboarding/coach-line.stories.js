import { html } from "../../../app/vendor/htm-preact.js";
import { CoachLine } from "../../../app/src/ui/onboarding-parts.js";
import { FLOW } from "../../../app/src/core/onboarding-flow.js";
import { docs } from "../figma.js";

export default {
  title: "Onboarding/Coach line",
  parameters: {
    ...docs(
      "The coach's line over the dim, above the lit card, on Jakarta/Bold/52: the accent in green (Great job!) when Accent is on, then " +
        "the line. The words are the flow's (coach in design-system/onboarding-flow.json): Task 1: Claim your reward, then Great job! " +
        "Now Task 2 and 3.",
      "Onboarding/Coach line",
    ),
    stage: { w: 1074, h: 200, dim: true },
  },
  argTypes: {
    accent: { name: "Accent", control: "boolean" },
    accentText: { name: "Accent text", control: "text", if: { arg: "accent" } },
    line: { name: "Line", control: "text" },
  },
  args: { accent: true, accentText: "Great job!", line: "Now Task 2" },
  render: ({ accent, accentText, line }) => html`<${CoachLine} line=${(accent ? `**${accentText}** ` : "") + line} top=${130} />`,
};

export const Next = { name: "Great job! Now Task 2" };
export const First = { name: "Task 1", args: { accent: false, line: FLOW.coach.first } };
