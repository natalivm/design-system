import { html } from "../../../app/vendor/htm-preact.js";
import { CompleteCard } from "../../../app/src/screens/onboarding-ui.js";
import { onboarding } from "../../../app/src/core/onboarding.js";
import { docs } from "../figma.js";

export default {
  title: "Onboarding/Mission complete",
  parameters: docs(
    "After the three tasks: the fox, the title, the three dots done, the bonus coins on a plain pill and the big Claim! (after a video " +
      "when one is ready). Then the 2x coins offer.",
    "Onboarding/Mission complete",
  ),
  argTypes: { video: { name: "Video ready", control: "boolean" } },
  args: { video: true },
  render: ({ video }) => {
    onboarding.setNoAd(!video);
    return html`<section class="hm-sec ob-sec"><${CompleteCard} s=${{ card: "complete", busy: false }} /></section>`;
  },
};

export const Default = {};
export const NoVideo = { name: "No video", args: { video: false } };
