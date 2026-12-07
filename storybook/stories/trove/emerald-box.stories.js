import { html } from "../../../app/vendor/htm-preact.js";
import { EmeraldBox } from "../../../app/src/screens/trove.js";
import { docs } from "../figma.js";

export default {
  title: "Trove/Emerald Box",
  parameters: {
    ...docs(
      "The mystery box of the Treasure Trove, on the page's dark green: how many are open (Opened), what it is, and its button (Trove/Box button, " +
        "exposed: State and Time). The event starts with two boxes to open: Open plays a rewarded video, then 250 emeralds fly from the box to the " +
        "bar. When both are open the button says when they come back (Waiting, Available in: 2h 45 m), and they keep coming back after the player " +
        "has qualified, to grow the share. When the page is in place the box drops in and bounces, then every few seconds it rattles and hops " +
        "with a pink glow, and Open lights up (core/trove.js: opened, boxAt).",
      "Trove/Emerald Box",
    ),
    screen: "tt fig go",
    stage: { w: 1080, h: 500 },
  },
  argTypes: {
    opened: { name: "Opened", control: "text" },
    state: { name: "State", control: "inline-radio", options: ["Open", "Waiting"] },
    time: { name: "Time", control: "text", if: { arg: "state", eq: "Waiting" } },
  },
  args: { opened: "0/2", state: "Open", time: "2h 45 m" },
  render: (a) => html`<${EmeraldBox} ...${a} />`,
};

export const ToOpen = { name: "To open" };
export const OneOpen = { name: "One open", args: { opened: "1/2" } };
export const Waiting = { args: { opened: "2/2", state: "Waiting" } };
