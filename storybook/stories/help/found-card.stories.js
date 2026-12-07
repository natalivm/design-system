import { html } from "../../../app/vendor/htm-preact.js";
import { FoundCard } from "../../../app/src/screens/help-ui.js";
import { docs } from "../figma.js";
import { HP } from "./hp.js";
import { ICONS } from "./hp.js";

export default {
  title: "Help/Found card",
  parameters: {
    ...docs("A question Besty found, in its bubble: cyan/50, 30 round, the question's picture in a blue/100 tile (Icon), the question " +
      "(Jakarta Bold 36) and the chevron. A tap opens the answer. The app's: the design showed answers only as pages.", "Help/Found card"),
    ...HP,
  },
  argTypes: {
    icon: { name: "Icon", control: "select", options: ICONS },
    text: { name: "Question", control: "text" },
  },
  args: { icon: "coins", text: "Lots of coins, small payout?" },
  render: (a) => html`<div class="hp-log"><div class="hp-bub" style="width:calc(616 * var(--u))"><${FoundCard} ...${a} /></div></div>`,
};

export const Default = { name: "Found card" };
