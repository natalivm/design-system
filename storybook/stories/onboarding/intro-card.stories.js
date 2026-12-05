import { html } from "../../../app/vendor/htm-preact.js";
import { IntroCard } from "../../../app/src/screens/onboarding-ui.js";
import { docs } from "../figma.js";

export default {
  title: "Onboarding/Intro card",
  parameters: {
    ...docs("The card, big, for the 1, 2, 3 at the start: the fox and the three big dots filling one by one.", "Onboarding/Intro card"),
    stage: { w: 1074, h: 382 },
  },
  argTypes: { dots: { name: "Dots filled", control: { type: "range", min: 0, max: 3, step: 1 } } },
  args: { dots: 2 },
  render: ({ dots }) => html`<${IntroCard} x=${18} y=${14} dots=${dots} />`,
};

export const Default = {};
