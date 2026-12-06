import { html } from "../../../app/vendor/htm-preact.js";
import { Header } from "../../../app/src/screens/trove.js";
import { docs } from "../figma.js";

export default {
  title: "Trove/Header",
  parameters: {
    ...docs(
      "The top of the $4,000 Treasure Trove, over everything: the forest (the Home event banner's) with the pot of gold, the event's " +
        "title with its countdown (Trove/Title, the banner's own), the green hills with their leaves, and Emeralds Earned with the " +
        "event's emerald bar (Trove/Emerald bar, the banner's too). It stays still while the page scrolls under it; in the app the " +
        "time counts down (core/clock.js).",
      "Trove/Header",
    ),
    screen: "tt fig",
    stage: { w: 1080, h: 646 },
  },
  render: () => html`<${Header} />`,
};

export const Default = {};
