import { html } from "../../../app/vendor/htm-preact.js";
import { Header } from "../../../app/src/screens/trove.js";
import { docs } from "../figma.js";

export default {
  title: "Trove/Header",
  parameters: {
    ...docs(
      "The top of the $4,000 Treasure Trove, over everything: the forest with the pot of gold and the title (one picture), the event's " +
        "countdown in a light pill, and Your Emeralds with the bar (Trove/Progress bar: the Track at full length, the Fill as long as the " +
        "count). It stays still while the page scrolls under it; in the app the time counts down (core/clock.js).",
      "Trove/Header",
    ),
    screen: "tt fig",
    stage: { w: 1080, h: 768 },
  },
  render: () => html`<${Header} />`,
};

export const Default = {};
