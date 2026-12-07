import { html } from "../../../app/vendor/htm-preact.js";
import { CashoutSheet, SheetFrame } from "../../../app/src/screens/cashout-ui.js";
import { clock } from "../../../app/src/core/cashout.js";
import { FLOW } from "../../../app/src/core/cashout-flow.js";
import { docs } from "../figma.js";

const { earned, waiting } = FLOW.scenarios;

export default {
  title: "Cash out/CashoutSheet",
  parameters: {
    ...docs(
      "The sheet that comes up over the dimmed Home from its Cash out button, one per state: Earned (the money, Cash out and Keep " +
        "playing; at the cap, Limit message adds the red message), Pending (the Countdown while the last payout converts), Empty " +
        "(nothing yet: Play games), Locked (the cash onboarding's player, under the first cash out's $10: Almost there!, the amount out " +
        "of $10 and what is left, with the lock; Play games) and Success (the money on its way, with Done alone). Built of AmountHero or Countdown, InfoRow and the buttons; the " +
        "words are the flow's.",
      "CashoutSheet",
    ),
    points: { w: 393 },
  },
  argTypes: {
    state: { name: "State", control: "inline-radio", options: ["Earned", "Pending", "Empty", "Locked", "Success"] },
    limit: { name: "Limit message", control: "boolean", if: { arg: "state", eq: "Earned" } },
  },
  args: { state: "Earned", limit: false },
  render: ({ state, limit }, { parameters }) => {
    const k = state.toLowerCase();
    return html`<${SheetFrame} label="Cash out"><${CashoutSheet} state=${k} limit=${limit && k === "earned"} cashing=${!!parameters.cashing}
      amount=${k === "empty" || k === "pending" ? "$0.00" : "$" + earned.balance.toFixed(2)} time=${clock(waiting.wait)} left=${waiting.wait} convert="3h 45m"
      goal="$10" toGo=${"$" + (10 - earned.balance).toFixed(2)} /></${SheetFrame}>`;
  },
};

export const Earned = {};
export const AtTheCap = { name: "Earned, at the cap", args: { limit: true } };
export const Cashing = { name: "Earned, cashing out", parameters: { cashing: true } };
export const Pending = { args: { state: "Pending" } };
export const Empty = { args: { state: "Empty" } };
export const Locked = { name: "Locked, under the first cash out", args: { state: "Locked" } };
export const Success = { args: { state: "Success" } };
