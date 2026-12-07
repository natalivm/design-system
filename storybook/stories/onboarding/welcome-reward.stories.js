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
        "for it, it is drawn smaller, whole. Pile Cash pile (the cash onboarding, Onboarding/Cash pile): +$0.50 counting up, the bills " +
        "where the coins were, and its Text, Real cash, straight into your balance!",
      ["Onboarding/Welcome reward", "Onboarding/Coin pile", "Onboarding/Cash pile"],
    ),
    frame: "screen",
    layout: "padded",
  },
  argTypes: {
    pile: { name: "Pile", control: "inline-radio", options: ["Coin pile", "Cash pile"] },
    video: { name: "Video ready", control: "boolean" },
  },
  args: { pile: "Coin pile", video: true },
  render: ({ video, pile }) => {
    const cash = pile === "Cash pile";
    onboarding.setNoAd(!video);
    return html`<${Reward} s=${{ popup: "reward", busy: false, cash }} live=${true} key=${cash} />`;
  },
};

export const Default = {};
export const Cash = { args: { pile: "Cash pile" } };
export const NoVideo = { name: "No video", args: { video: false } };
