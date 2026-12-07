import { html } from "../../../app/vendor/htm-preact.js";
import { QuestionIcon } from "../../../app/src/screens/help-ui.js";
import { docs } from "../figma.js";
import { HP } from "./hp.js";
import { ICONS } from "./hp.js";

const NAME = { review: "Review", accounts: "Accounts", phone: "Phone", face: "Face", coins: "Coins", provider: "Provider", games: "Games", amazon: "Amazon",
  legit: "Legit", details: "Details", hotdeals: "Hot Deals", referral: "Referral" };

export default {
  title: "Help/Question icon",
  parameters: {
    ...docs("A question's picture, one component per question: what the Icon swap of Help/Question card, Help/Answer head and " +
      "Help/Found card offers. 302 x 292 at the top of an answer, in a blue/100 tile in the cards. Pictures, not vectors.",
      ICONS.map((i) => "Help/Question icon/" + NAME[i])),
    ...HP, stage: { w: 302, h: 292 },
  },
  argTypes: { icon: { name: "Icon", control: "select", options: ICONS } },
  args: { icon: "coins" },
  render: ({ icon }) => html`<${QuestionIcon} icon=${icon} style="width:100%;height:100%;object-fit:contain" />`,
};

export const Coins = { name: "Coins" };
export const Referral = { name: "Referral", args: { icon: "referral" } };
