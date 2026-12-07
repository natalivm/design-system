import { html } from "../../../app/vendor/htm-preact.js";
import { BoxButton } from "../../../app/src/screens/trove.js";
import { docs } from "../figma.js";

export default {
  title: "Trove/Box button",
  parameters: {
    ...docs(
      "The Emerald Box's button, nested in Trove/Emerald Box and exposed on it, both with the video mark. Open: green, a rewarded video " +
        "that opens a box. Waiting: both boxes are open, -1h in amber, a rewarded video that takes an hour off the wait until they are back.",
      "Trove/Box button",
    ),
    screen: "tt fig",
    stage: { w: 431, h: 106 },
  },
  argTypes: { state: { name: "State", control: "inline-radio", options: ["Open", "Waiting"] } },
  args: { state: "Open" },
  render: (a) => html`<${BoxButton} ...${a} />`,
};

export const Open = {};
export const Waiting = { name: "Waiting (-1h)", args: { state: "Waiting" } };
