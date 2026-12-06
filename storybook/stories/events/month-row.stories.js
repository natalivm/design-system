import { html } from "../../../app/vendor/htm-preact.js";
import { MonthRow } from "../../../app/src/screens/events.js";
import { docs } from "../figma.js";

export default {
  title: "Events/Month row",
  parameters: {
    ...docs(
      "The row over a month's card: the calendar, the month and, on the right, when (when it starts, a countdown, or Coming soon). " +
        "Clock puts the clock before a time that counts down (July). In the app the time is a live countdown (core/clock.js).",
      "Events/Month row",
    ),
    screen: "ev fig",
    stage: { w: 1038, h: 105 },
  },
  argTypes: {
    month: { name: "Month", control: "text" },
    when: { name: "When", control: "text" },
    clock: { name: "Clock", control: "boolean" },
  },
  args: { month: "August", when: "Starts in 22:30:00", clock: false },
  render: (a) => html`<${MonthRow} ...${a} tick />`,
};

export const StartsIn = { name: "Starts in" };
export const Clock = { args: { month: "July", when: "22:30:00", clock: true } };
export const ComingSoon = { name: "Coming soon", args: { month: "Jun", when: "Coming soon" } };
