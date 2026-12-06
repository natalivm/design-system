import { html } from "../../../app/vendor/htm-preact.js";
import { Reward } from "../../../app/src/screens/onboarding-ui.js";
import { onboarding } from "../../../app/src/core/onboarding.js";
import { docs } from "../figma.js";

export default {
  title: "Onboarding/Welcome reward",
  parameters: {
    ...docs(
      "The welcome bonus, over the Home: the title, the coins and sparks (pictures: the coins are Onboarding/Coin pile), the amount " +
        "counting up, a line and Claim Now! (the Popup size of Onboarding/Button, after a video when one is ready). On a screen too short " +
        "for it, it is drawn smaller, whole.",
      ["Onboarding/Welcome reward", "Onboarding/Coin pile"],
    ),
    frame: "screen",
    layout: "padded",
  },
  argTypes: { video: { name: "Video ready", control: "boolean" } },
  args: { video: true },
  render: ({ video }) => {
    onboarding.setNoAd(!video);
    return html`<${Reward} s=${{ popup: "reward", busy: false }} live=${true} />`;
  },
};

export const Default = {};
export const NoVideo = { name: "No video", args: { video: false } };
