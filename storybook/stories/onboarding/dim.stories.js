import { html } from "../../../app/vendor/htm-preact.js";
import { Dim } from "../../../app/src/ui/onboarding-parts.js";
import { docs } from "../figma.js";

export default {
  title: "Onboarding/Dim",
  parameters: {
    ...docs(
      "The dim over the Home while the coach shows a task (alpha/black 90%): one place is lit, the card, and what is dim cannot be " +
        "pressed. During the 1, 2, 3 all of it is dim (Shut) and the big card goes over it. The waits for the App Store and a video " +
        "(Onboarding/Wait line) are on the same dim.",
      "Onboarding/Dim",
    ),
    stage: { w: 1074, h: 700 },
  },
  argTypes: { shut: { name: "Shut", control: "boolean", description: "All of it dim (the 1, 2, 3)" } },
  args: { shut: false },
  render: ({ shut }) => html`<div class="sb-clip"><div class="sb-home"></div><${Dim} x=${18} y=${180} w=${1038} h=${342} W=${1074} H=${700} shut=${shut} /></div>`,
};

export const CardLit = { name: "Card lit" };
export const Shut = { args: { shut: true } };
