import { html } from "../../../app/vendor/htm-preact.js";
import { EmeraldBox } from "../../../app/src/screens/trove.js";
import { docs } from "../figma.js";

export default {
  title: "Trove/Emerald Box",
  parameters: {
    ...docs(
      "The mystery box of the Treasure Trove, on the page's dark green, and its button (Trove/Box button, exposed: State). Open: how many " +
        "are open (Opened) and Open the box to collect your emeralds; Open plays a rewarded video, then 250 emeralds fly from the box to " +
        "the bar. Waiting: both are open, the box grey and still, Out of stock, Next Box available in and the time (Time) over -1h, a " +
        "rewarded video that takes an hour off the wait. They come back when it runs out, before and after the player has qualified. When " +
        "the page is in place a box to open drops in and bounces, then every few seconds it rattles and hops with a pink glow, and its " +
        "button lights up (core/trove.js: opened, boxAt).",
      "Trove/Emerald Box",
    ),
    screen: "tt fig go",
    stage: { w: 1080, h: 500 },
  },
  argTypes: {
    state: { name: "State", control: "inline-radio", options: ["Open", "Waiting"] },
    opened: { name: "Opened", control: "text", if: { arg: "state", eq: "Open" } },
    time: { name: "Time", control: "text", if: { arg: "state", eq: "Waiting" } },
  },
  args: { state: "Open", opened: "0/2", time: "2h 45 m" },
  render: (a) => html`<${EmeraldBox} ...${a} />`,
};

export const ToOpen = { name: "To open" };
export const OneOpen = { name: "One open", args: { opened: "1/2" } };
export const Waiting = { name: "Out of stock (-1h)", args: { state: "Waiting" } };
