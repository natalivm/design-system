import { html } from "../../../app/vendor/htm-preact.js";
import { HistoryList } from "../../../app/src/screens/cashout-ui.js";
import { FLOW } from "../../../app/src/core/cashout-flow.js";
import { docs } from "../figma.js";

export default {
  title: "Cash out/HistoryList",
  parameters: {
    ...docs(
      "The payouts, newest first (the flow's history). Right after a cash out (Payout just made), today's payout is on top, Pending.",
      "HistoryList",
    ),
    points: { w: 361 },
  },
  argTypes: { just: { name: "Payout just made", control: "boolean" } },
  args: { just: false },
  render: ({ just }) => html`<${HistoryList} paid=${just ? FLOW.scenarios.waiting.paid : null} />`,
};

export const Default = {};
export const PayoutJustMade = { name: "Payout just made", args: { just: true } };
