import { html } from "../../../app/vendor/htm-preact.js";
import { Trove } from "../../../app/src/screens/trove.js";
import { trove } from "../../../app/src/core/trove.js";
import { docs } from "../figma.js";

// Back goes where the page came from in the app; here it does nothing
const nav = { go() {}, back() {}, replace() {} };

export default {
  title: "Trove/Page",
  parameters: {
    ...docs(
      "The whole Treasure Trove page, as the Home event banner and the Events August card open it. In Figma it is one component, " +
        "an auto layout of rows (each part's gap above it as top padding, its left offset as left padding): the screen " +
        "\"Treasure Trove screen\" is an instance of it, the phone's 2400, and \"Treasure Trove - full length\" another, as tall as the " +
        "page, so moving a part there moves it on both. The header stays still while the rest scrolls under it. Three states, as in " +
        "Figma's Treasure Trove flow: none collected (the event's start: two Emerald Boxes to open), a few (both boxes open and " +
        "waiting to come back; the share counts down from what the player saw last, and Others collected up: others collected meanwhile) and qualified (the " +
        "boxes are back, to grow the share).",
      "Trove/Page",
    ),
    frame: "screen",
    ratio: 2400 / 1080,
  },
  argTypes: { state: { name: "State", control: "inline-radio", options: ["None collected", "A few collected", "Qualified"] } },
  args: { state: "A few collected" },
  // the event as each Figma frame has it (core/trove.js): 0, 1250 and 2750 emeralds; the boxes 0/2, 2/2 (waiting) and 0/2
  render: ({ state }) => {
    trove.pose({ "None collected": "none", "A few collected": "almost", Qualified: "qualified" }[state], { remind: false });
    return html`<${Trove} key=${state} nav=${nav} />`;
  },
};

export const AFew = { name: "A few collected" };
export const None = { name: "None collected", args: { state: "None collected" } };
export const Qualified = { args: { state: "Qualified" } };
