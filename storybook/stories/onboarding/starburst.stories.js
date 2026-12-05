import { html } from "../../../app/vendor/htm-preact.js";
import { Starburst } from "../../../app/src/ui/onboarding-parts.js";
import { docs } from "../figma.js";

export default {
  title: "Onboarding/Starburst",
  parameters: {
    ...docs("The starburst with its word, tilted as in Figma: Boost! on the offer, It’s ON once the boost is on. On the boost card it throbs slowly.", "Onboarding/Starburst"),
    stage: { w: 340, h: 330, card: true },
  },
  argTypes: { word: { name: "Word", control: "text" } },
  args: { word: "Boost!" },
  render: ({ word }) => html`<${Starburst} x=${20} y=${20} word=${word} />`,
};

export const Boost = {};
export const ItsOn = { name: "It’s ON", args: { word: "It’s ON" } };
