import { html } from "../../../app/vendor/htm-preact.js";
import { TapBubble } from "../../../app/src/screens/home-cards.js";
import { docs } from "../figma.js";

export default {
  title: "Home/Tap bubble",
  parameters: {
    ...docs(
      "The bubble over the event banner's mystery box when the player has not opened the Treasure Trove for a day (or ever): Tap, on " +
        "Jakarta Bold 42. It bobs now and then (not with reduced motion), and goes for a day once the banner is opened. Shown here on " +
        "the dim so the white shows; in the app it sits on the banner's forest.",
      "Home/Tap bubble",
    ),
    stage: { w: 262, h: 171, dim: true },
  },
  argTypes: { word: { name: "Word", control: "text" } },
  args: { word: "Tap" },
  render: ({ word }) => html`<${TapBubble} x=${20} y=${20} word=${word} />`,
};

export const Default = {};
