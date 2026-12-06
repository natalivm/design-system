import { html } from "../../../app/vendor/htm-preact.js";
import { ClaimPopup } from "../../../app/src/screens/referral-ui.js";
import { docs } from "../figma.js";
import { page, layer, PAGE } from "./rf.js";

export default {
  title: "Referral/Claim popup",
  parameters: {
    ...docs(
      "The reward popup over the dim: a milestone reached (Awesome!) or a code accepted (See my rewards). The title, the onboarding's " +
        "Coin pile, the amount, what it was for, Next reward (Show next reward) and one button.",
      "Referral/Claim popup",
    ),
    ...PAGE, stage: { w: 1080, h: 1760 },
  },
  argTypes: {
    showNext: { name: "Show next reward", control: "boolean" },
    title: { name: "Title", control: "text" },
    amount: { name: "Amount", control: "text" },
    message: { name: "Message", control: "text" },
  },
  args: { showNext: true, title: "Milestone 3 reached!", amount: "+$0.50", message: "Your friend earned $2.\nYour reward went straight to your Money Balance." },
  render: ({ showNext, ...a }) => layer(html`<div class="pp-scrim on"><${ClaimPopup} ...${a} next=${showNext && { t: "New friend earns $3", v: "+$1.50" }} /></div>`),
};

export const MilestoneReached = { name: "Milestone reached" };
export const CodeAccepted = { name: "Code accepted", args: { showNext: false, title: "Code accepted!", amount: "+200,000", message: "Keep playing to open 7 gifts, 2,000,000 coins in all." } };
