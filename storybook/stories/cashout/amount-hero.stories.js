import { html } from "../../../app/vendor/htm-preact.js";
import { AmountHero } from "../../../app/src/screens/cashout-ui.js";
import { FLOW } from "../../../app/src/core/cashout-flow.js";
import { docs } from "../figma.js";

export default {
  title: "Cash out/AmountHero",
  parameters: {
    ...docs(
      "The balance card at the top of the cash-out sheet. Green is money: Earned (with the History pill) and Success; navy is nothing " +
        "yet: Empty. The converting sheet has the Countdown card in its place. The words are the flow's (design-system/cashout-flow.json).",
      "AmountHero",
    ),
    points: { w: 361 },
  },
  argTypes: { state: { name: "State", control: "inline-radio", options: ["Earned", "Empty", "Success"] } },
  args: { state: "Earned" },
  render: ({ state }) => {
    const k = state.toLowerCase(), sh = FLOW.sheets[k];
    return html`<${AmountHero} state=${k} eyebrow=${sh.eyebrow} amount=${k === "empty" ? "$0.00" : "$2.81"} sub=${sh.sub} history=${sh.history && FLOW.historyPill} />`;
  },
};

export const Earned = {};
export const Empty = { args: { state: "Empty" } };
export const Success = { args: { state: "Success" } };
