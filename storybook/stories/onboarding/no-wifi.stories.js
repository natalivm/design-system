import { html } from "../../../app/vendor/htm-preact.js";
import { NoWifi } from "../../../app/src/ui/onboarding-parts.js";
import { docs } from "../figma.js";

export default {
  title: "Onboarding/No wifi",
  parameters: {
    ...docs(
      "No video ready: the 2x offer shows this where the fox was (200 wide), and folded on the left (96 wide). The slash is cut out of the " +
        "waves with the card's purple under it.",
      "Onboarding/No wifi",
    ),
    stage: { w: 240, h: 214, card: true },
  },
  argTypes: { w: { name: "Width", control: "inline-radio", options: [200, 96, 120] } },
  args: { w: 200 },
  render: ({ w }) => html`<${NoWifi} x=${20} y=${20} w=${w} />`,
};

export const OnTheCard = { name: "On the card" };
export const Folded = { args: { w: 96 } };
