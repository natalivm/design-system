import { html } from "../../../app/vendor/htm-preact.js";
import { TroveTitle } from "../../../app/src/ui/trove-title.js";
import { docs } from "../figma.js";

export default {
  title: "Shared/Trove title",
  parameters: {
    ...docs(
      "The event's title: Win the $4,000 Prize on Baloo, yellow with a navy outline, and, with Timer on, the clock and the time left " +
        "beside Prize, on its baseline. Show = Share, on the Events August card once the player has qualified: Grow your share and the " +
        "share, its cents big and three decimals after them small, the timer under it. One component for the Home event banner, the " +
        "Events August card and the Treasure Trove's header (and the popups' tops), so a change to its words, colours or the timer's " +
        "place is made once. In the app the time counts down (core/clock.js).",
      "Trove/Title",
    ),
    screen: "tt fig",
    stage: { w: 395, h: 272.8 },
  },
  argTypes: {
    show: { name: "Show", control: "inline-radio", options: ["Prize", "Share"] },
    amount: { name: "Amount", control: "text", if: { arg: "show", eq: "Prize" } },
    cents: { name: "Cents", control: "text", if: { arg: "show", eq: "Share" } },
    more: { name: "More", control: "text", if: { arg: "show", eq: "Share" } },
    timer: { name: "Timer", control: "boolean" },
    time: { name: "Time", control: "text" },
  },
  args: { show: "Prize", amount: "$4,000", cents: "$0.02", more: "678", timer: true, time: "04:15:25" },
  render: (a) => html`<${TroveTitle} x=${0} y=${0} ...${a} />`,
};

export const Default = {};
export const Share = { name: "Share (the August card, qualified)", args: { show: "Share" } };
export const NoTimer = { name: "No timer (Previous rewards)", args: { timer: false } };
