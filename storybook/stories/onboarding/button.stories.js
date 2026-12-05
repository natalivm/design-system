import { html } from "../../../app/vendor/htm-preact.js";
import { Button } from "../../../app/src/ui/onboarding-parts.js";
import { docs } from "../figma.js";

export default {
  title: "Onboarding/Button",
  parameters: {
    ...docs(
      "The one action button: blue GO!, green Claim!. With the video icon after the label when it plays a rewarded video first; the " +
        "icon goes when no video is ready. The tasks' size (307 × 91) or the big one (324 × 107). Popup is the welcome reward's " +
        "Claim Now! and the double offer's GET DOUBLE and GET NOW! (Onboarding/Welcome reward, Onboarding/Double offer). Hint is the " +
        "app's, not a Figma property: the button lights up every few seconds (a pop, a ring in its own colour and a shine, as the " +
        "Treasure Trove's Open button) to say tap it, as every claim button in the flow does until it is pressed.",
      "Onboarding/Button",
    ),
    stage: { w: 364, h: 147, card: true },
  },
  argTypes: {
    tone: { name: "Tone", control: "inline-radio", options: ["Go", "Claim"] },
    size: { name: "Size", control: "inline-radio", options: ["Card", "Big"] },
    label: { name: "Label", control: "text" },
    ad: { name: "Video", control: "boolean" },
    hint: { name: "Hint", control: "boolean" },
  },
  args: { tone: "Go", size: "Card", label: "GO!", ad: false, hint: false },
  // the Figma variant values, as the app's props: tone "go" | "claim", big
  render: ({ tone, size, label, ad, hint }) => html`<${Button} x=${20} y=${20} tone=${tone.toLowerCase()} big=${size === "Big"} label=${label} ad=${ad} hint=${hint} onClick=${() => {}} />`,
};

export const Go = {};
export const Claim = { args: { tone: "Claim", label: "Claim!", ad: true } };
export const ClaimBig = { name: "Claim, big", args: { tone: "Claim", size: "Big", label: "Claim!", ad: true } };
export const NoVideo = { name: "Claim, no video", args: { tone: "Claim", label: "Claim!", ad: false } };
export const ClaimHint = { name: "Claim, hinting", args: { tone: "Claim", label: "Claim!", ad: true, hint: true } };
