import { html } from "../../../app/vendor/htm-preact.js";
import { RedeemBox } from "../../../app/src/screens/referral-ui.js";
import { docs } from "../figma.js";
import { page, layer, PAGE } from "./rf.js";

export default {
  title: "Referral/Redeem box",
  parameters: {
    ...docs(
      "Got an invite code? on the invite hub, until a code is used: the Code input, then the Error row (what was wrong with the code) " +
        "or the Note row (Show note: the code came from a friend's link).",
      "Referral/Redeem box",
    ),
    ...PAGE,
  },
  argTypes: {
    title: { name: "Title", control: "text" },
    error: { name: "Error", control: "boolean" },
    message: { name: "Error message", control: "text" },
    showNote: { name: "Show note", control: "boolean" },
    note: { name: "Note", control: "text" },
  },
  args: { title: "Got an invite code?", error: false, message: "That code doesn't exist. Check it and try again.", showNote: false, note: "Code filled in from your friend's invite link. Tap Redeem to use it." },
  render: ({ title, error, message, showNote, note }) => page(html`<${RedeemBox} title=${title} value=${error ? "ZZZZ-ZZZZ" : showNote ? "R4XB-82TN" : ""}
    error=${error ? message : ""} note=${showNote ? note : ""} />`),
};

export const Default = {};
export const WrongCode = { name: "Wrong code", args: { error: true } };
export const FromALink = { name: "From a link", args: { showNote: true } };
