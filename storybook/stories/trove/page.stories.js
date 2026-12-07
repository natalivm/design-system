import { html } from "../../../app/vendor/htm-preact.js";
import { Trove } from "../../../app/src/screens/trove.js";
import { trove, BOXES, BOX_WAIT } from "../../../app/src/core/trove.js";
import { docs } from "../figma.js";

// Back goes where the page came from in the app; here it does nothing
const nav = { go() {}, back() {}, replace() {} };

export default {
  title: "Trove/Page",
  parameters: {
    ...docs(
      "The whole Treasure Trove page, as the Home event banner, the intro and Get More! and the Events August card open it. In Figma " +
        "it is one component, an auto layout of rows (each part's gap above it as top padding, its left offset as left padding), and " +
        "every frame of the flow that shows the page is an instance of it. Its Share property puts the share block in once the player " +
        "has qualified: the header's foot then says Grow your share with the share, and the rows under it move down. The header stays " +
        "still while the rest scrolls under it. The states of Figma's Treasure Trove flow: from the start (two Emerald Boxes to open), " +
        "no box (both open: Out of stock and -1h) and qualified (the share block, the share counting).",
      "Trove/Page",
    ),
    frame: "screen",
    ratio: 2400 / 1080,
  },
  // State: Qualified is Figma's Share on
  argTypes: { state: { name: "State", control: "inline-radio", options: ["From the start", "No box", "Qualified"] } },
  args: { state: "From the start" },
  // the event as each Figma frame has it (core/trove.js): Trove 2 (0, two boxes), Trove 4 (500, the boxes waiting), Trove 8 (2750)
  render: ({ state }) => {
    if (state === "No box") trove.pose("none", { intro: false, remind: false, mine: 500, opened: BOXES, boxAt: Date.now() + BOX_WAIT * 1000 });
    else trove.pose(state === "Qualified" ? "qualified" : "none", { intro: false, remind: false });
    return html`<${Trove} key=${state} nav=${nav} />`;
  },
};

export const FromTheStart = { name: "From the start" };
export const NoBox = { name: "No box (-1h)", args: { state: "No box" } };
export const Qualified = { name: "Qualified (Share)", args: { state: "Qualified" } };
