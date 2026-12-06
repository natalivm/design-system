import { html } from "../../../app/vendor/htm-preact.js";
import { Header, Balance } from "../../../app/src/screens/referral-ui.js";
import { docs } from "../figma.js";
import { page, layer, PAGE } from "./rf.js";

export default {
  title: "Referral/Header",
  parameters: {
    ...docs(
      "The top of the referral pages: blue/550 with the white pattern, the two foxes, Back and the \u201ci\u201d (How it works). Hub (the " +
        "invite hub) has the title; Pass (a friend's page, the welcome bonus) has \u201cInvite a friend, get\u201d, the $20 and PER FRIEND. " +
        "Show balance puts Referral/Balance by Back (its Balance is set on the nested instance): the welcome bonus's, where its gifts fly to.",
      "Referral/Header",
    ),
    ...PAGE, stage: { w: 1080, h: 472.7 },
  },
  argTypes: {
    kind: { name: "Kind", control: "inline-radio", options: ["Hub", "Pass"] },
    show: { name: "Show balance", control: "boolean" },
    title: { name: "Title", control: "text" },
    balance: { name: "Balance", control: "text" },
    eyebrow: { name: "Eyebrow", control: "text" },
    amount: { name: "Amount", control: "text" },
    perFriend: { name: "Per friend", control: "text" },
  },
  args: { kind: "Hub", show: false, title: "Referral\nprogram", balance: "236,378", eyebrow: "Invite a friend, get", amount: "$20", perFriend: "PER\nFRIEND" },
  render: ({ kind, show, balance, ...text }) => html`<${Header} kind=${kind} ...${text}
    balance=${show && html`<${Balance} coins=${balance} style="left:calc(153.9 * var(--u));top:calc(131.9 * var(--u))" />`} />`,
};

export const Hub = {};
export const Pass = { args: { kind: "Pass", show: true } };
