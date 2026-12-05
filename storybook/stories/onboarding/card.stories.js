import { html } from "../../../app/vendor/htm-preact.js";
import { Card } from "../../../app/src/ui/onboarding-parts.js";
import { docs } from "../figma.js";

export default {
  title: "Onboarding/Card",
  parameters: docs(
    "The purple card every state of the onboarding sits on, above the Home's tiles: 1038 wide, as tall as its state (the tasks 342, " +
      "Mission complete 273, the boost folded 164). It grows and shrinks between states.",
    "Onboarding/Card",
  ),
  argTypes: { h: { name: "Height", control: "inline-radio", options: [342, 273, 164] } },
  args: { h: 342 },
  render: ({ h }) => html`<section class="hm-sec ob-sec"><${Card} h=${h} /></section>`,
};

export const Default = {};
