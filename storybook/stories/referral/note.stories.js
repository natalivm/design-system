import { html } from "../../../app/vendor/htm-preact.js";
import { Note } from "../../../app/src/screens/referral-ui.js";
import { docs } from "../figma.js";
import { page, layer, PAGE } from "./rf.js";

const STREAK = "Streak reset: your friend missed a day. The streak targets start again from day 1.";

export default {
  title: "Referral/Note",
  parameters: {
    ...docs("The line under the milestones: where the rewards go. Warn is the red one, over it, when a streak broke.", "Referral/Note"),
    ...PAGE,
  },
  argTypes: { tone: { name: "Tone", control: "inline-radio", options: ["Default", "Warn"] }, text: { name: "Text", control: "text" } },
  args: { tone: "Default", text: "Cash rewards go straight to your Money Balance." },
  render: ({ tone, text }) => page(html`<${Note} text=${text} warn=${tone === "Warn"} />`),
};

export const Default = {};
export const Warn = { args: { tone: "Warn", text: STREAK } };
