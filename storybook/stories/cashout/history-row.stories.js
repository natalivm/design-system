import { html } from "../../../app/vendor/htm-preact.js";
import { HistoryRow } from "../../../app/src/screens/cashout-ui.js";
import { docs } from "../figma.js";

export default {
  title: "Cash out/HistoryRow",
  parameters: {
    ...docs("A payout in the History: its date, its status (Paid in green, Pending in grey, Failed in red) and its amount. Shown in its list.", "HistoryRow"),
    points: { w: 361 },
  },
  argTypes: {
    date: { name: "Date", control: "text" },
    amount: { name: "Amount", control: "text" },
    status: { name: "Status", control: "inline-radio", options: ["Paid", "Pending", "Failed"] },
  },
  args: { date: "April 26", amount: "$1.30", status: "Paid" },
  render: ({ date, amount, status }) => html`<div class="co-list" role="list"><${HistoryRow} date=${date} amount=${amount} status=${status.toLowerCase()} /></div>`,
};

export const Paid = {};
export const Pending = { args: { status: "Pending" } };
export const Failed = { args: { status: "Failed" } };
