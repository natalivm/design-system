import { html } from "../../../app/vendor/htm-preact.js";
import { Bell } from "../../../app/src/screens/trove-popups.js";
import { docs } from "../figma.js";

export default {
  title: "Trove/Bell",
  parameters: {
    ...docs(
      "The bell on Notify me! (Oh, no! with notifications off: Trove/Popup's Bell): white, with its red dot. It rings every few " +
        "seconds, swinging from its top less each time with the clapper a moment behind (the app's animation; still with reduced motion).",
      "Trove/Bell",
    ),
    screen: "tp",
    stage: { w: 130, h: 130, dim: true },
  },
  render: () => html`<${Bell} />`,
};

export const Default = {};
