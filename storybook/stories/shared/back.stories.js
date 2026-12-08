import { html } from "../../../app/vendor/htm-preact.js";
import { BackButton } from "../../../app/src/ui/kit.js";
import { docs } from "../figma.js";

const nav = { back() {} };

export default {
  title: "Shared/Back",
  parameters: {
    ...docs(
      "The way back, in the top-left corner of a screen opened from the Home: the Treasure Trove page and its Previous rewards (in Figma " +
        "on Trove/Page, so on every frame that shows the page, and on Trove 14), Tasks and the Money Safe (on each of their frames, over " +
        "the header). The disc (alpha/black 40%, " +
        "ringed in alpha/white 40%) and the white chevron, 4 pt from the corner, still while the screen scrolls; darker while pressed.",
      "Back",
    ),
    points: { w: 393 },
  },
  render: () => html`<div style="position:relative;height:56px"><${BackButton} nav=${nav} /></div>`,
};

export const Default = {};
