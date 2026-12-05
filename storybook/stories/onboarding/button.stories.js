import { html } from "../../../app/vendor/htm-preact.js";
import { Button } from "../../../app/src/ui/onboarding-parts.js";
import { docs } from "../figma.js";

export default {
  title: "Onboarding/Button",
  parameters: {
    ...docs(
      "The one action button: blue GO!, green Claim!. With the video icon after the label when it plays a rewarded video first; the " +
        "icon goes when no video is ready. The tasks' size (307 × 91) or the big one (324 × 107). Popup is the welcome reward's " +
        "Claim Now! (Onboarding/Welcome reward).",
      "Onboarding/Button",
    ),
    stage: { w: 364, h: 147, card: true },
  },
  argTypes: {
    tone: { name: "Tone", control: "inline-radio", options: ["Go", "Claim"] },
    size: { name: "Size", control: "inline-radio", options: ["Card", "Big"] },
    label: { name: "Label", control: "text" },
    ad: { name: "Video", control: "boolean" },
  },
  args: { tone: "Go", size: "Card", label: "GO!", ad: false },
  // the Figma variant values, as the app's props: tone "go" | "claim", big
  render: ({ tone, size, label, ad }) => html`<${Button} x=${20} y=${20} tone=${tone.toLowerCase()} big=${size === "Big"} label=${label} ad=${ad} onClick=${() => {}} />`,
};

export const Go = {};
export const Claim = { args: { tone: "Claim", label: "Claim!", ad: true } };
export const ClaimBig = { name: "Claim, big", args: { tone: "Claim", size: "Big", label: "Claim!", ad: true } };
export const NoVideo = { name: "Claim, no video", args: { tone: "Claim", label: "Claim!", ad: false } };
