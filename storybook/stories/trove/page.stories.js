import { html } from "../../../app/vendor/htm-preact.js";
import { Trove } from "../../../app/src/screens/trove.js";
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
        "page, so moving a part there moves it on both. The header stays still while the rest scrolls under it; the box drops in, " +
        "then rattles and hops every few seconds.",
      "Trove/Page",
    ),
    frame: "screen",
    ratio: 2400 / 1080,
  },
  render: () => html`<${Trove} nav=${nav} />`,
};

export const Default = {};
