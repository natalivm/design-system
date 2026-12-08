import { html } from "../../../app/vendor/htm-preact.js";
import { MoneyCard } from "../../../app/src/screens/help-ui.js";
import { docs } from "../figma.js";
import { HP } from "./hp.js";

export default {
  title: "Help/Money card",
  parameters: {
    ...docs("What the player has earned, on the Profile, a blue/50 card 982 x 240: Total money earned (Jakarta Medium 48, blue/650: 6:1 on blue/50) and the amount (Bold 100). " +
      "In the app it is the wallet plus what was just cashed out (core/cashout.js).", "Help/Money card"),
    ...HP,
  },
  argTypes: { label: { name: "Label", control: "text" }, amount: { name: "Amount", control: "text" } },
  args: { label: "Total money earned", amount: "$0.15" },
  render: (a) => html`<div class="hp-pbody"><${MoneyCard} ...${a} /></div>`,
};

export const Default = { name: "Money card" };
