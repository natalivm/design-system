import { html } from "../../../app/vendor/htm-preact.js";
import { HistorySheet, SheetFrame } from "../../../app/src/screens/cashout-ui.js";
import { FLOW } from "../../../app/src/core/cashout-flow.js";
import { docs } from "../figma.js";

export default {
  title: "Cash out/HistorySheet",
  parameters: {
    ...docs(
      "The History, in the same sheet: HistoryHeader over HistoryList. Payout just made is its HistoryList's, right after a cash out.",
      "HistorySheet",
    ),
    points: { w: 393 },
  },
  argTypes: { just: { name: "Payout just made", control: "boolean" } },
  args: { just: false },
  render: ({ just }) => html`<${SheetFrame} label=${FLOW.history.title}><${HistorySheet} paid=${just ? FLOW.scenarios.waiting.paid : null} /></${SheetFrame}>`,
};

export const Default = {};
export const PayoutJustMade = { name: "Payout just made", args: { just: true } };
