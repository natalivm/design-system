import { html } from "../../../app/vendor/htm-preact.js";
import { BoxButton } from "../../../app/src/screens/trove.js";
import { docs } from "../figma.js";

export default {
  title: "Trove/Box button",
  parameters: {
    ...docs(
      "The Emerald Box's button, nested in Trove/Emerald Box and exposed on it. Open: the green button with the video sign, a rewarded video " +
        "that opens a box. Waiting: both boxes are open, and it says when they are back (Time, counted down by the minute in the app).",
      "Trove/Box button",
    ),
    screen: "tt fig",
    stage: { w: 431, h: 106 },
  },
  argTypes: {
    state: { name: "State", control: "inline-radio", options: ["Open", "Waiting"] },
    time: { name: "Time", control: "text", if: { arg: "state", eq: "Waiting" } },
  },
  args: { state: "Open", time: "2h 45 m" },
  render: (a) => html`<${BoxButton} ...${a} />`,
};

export const Open = {};
export const Waiting = { args: { state: "Waiting" } };
