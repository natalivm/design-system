/* How the app writes a number, one way everywhere, as Americans write it: coins with commas (5,900,378), cash in the flow's currency with
   its cents ($2.81, $1,234.50), and a short amount where a reward is named (25K, 2M).

     fmt.coins(5900378)   "5,900,378"
     fmt.cash(2.1)        "$2.10"
     fmt.short(250000)    "250K" */
import { FLOW } from "./cashout-flow.js";

const number = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });   // a coin is whole: a count on its way is rounded
const money = new Intl.NumberFormat("en-US", { style: "currency", currency: FLOW.currency });

export const fmt = {
  coins: (n) => number.format(n),
  cash: (n) => money.format(n),
  short: (n) => (n >= 1e6 ? n / 1e6 + "M" : n >= 1e3 ? n / 1e3 + "K" : String(n)),
};
