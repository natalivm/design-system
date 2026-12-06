import { html } from "../../../app/vendor/htm-preact.js";
import { CashLanded } from "../../../app/src/screens/referral-ui.js";
import { docs } from "../figma.js";
import { page, layer, PAGE } from "./rf.js";

export default {
  title: "Referral/Cash landed",
  parameters: {
    ...docs(
      "A cash reward lands: the Home's own Top strip over the dim, the Added amount by the cash (which counts up), the Message and the " +
        "Hint; a tap anywhere closes it.",
      "Referral/Cash landed",
    ),
    ...PAGE, stage: { w: 1080, h: 1100 },
  },
  argTypes: { added: { name: "Added", control: "text" }, message: { name: "Message", control: "text" }, hint: { name: "Hint", control: "text" } },
  args: { added: "+$0.50", message: "+$0.50 added to your cash balance", hint: "Tap anywhere to continue" },
  render: (a) => layer(html`<div class="rf-ov cf on"><${CashLanded} ...${a} /></div>`),
};

export const Default = {};
