import { html } from "../../../app/vendor/htm-preact.js";
import { TroveTitle } from "../../../app/src/ui/trove-title.js";
import { docs } from "../figma.js";

export default {
  title: "Shared/Trove title",
  parameters: {
    ...docs(
      "The event's title: Win the $4,000 Prize on Baloo, yellow with a navy outline, and, with Timer on, the clock and the time left " +
        "beside Prize, on its baseline. One component for the Home event banner, the Events August card (Timer off: the row above " +
        "says when) and the Treasure Trove's header, so a change to its words, colours or the timer's place is made once. In the app " +
        "the time counts down (core/clock.js).",
      "Trove/Title",
    ),
    screen: "tt fig",
    stage: { w: 395, h: 272.8 },
  },
  argTypes: {
    amount: { name: "Amount", control: "text" },
    timer: { name: "Timer", control: "boolean" },
    time: { name: "Time", control: "text" },
  },
  args: { amount: "$4,000", timer: true, time: "04:15:25" },
  render: (a) => html`<${TroveTitle} x=${0} y=${0} ...${a} />`,
};

export const Default = {};
export const NoTimer = { name: "No timer (the August card)", args: { timer: false } };
