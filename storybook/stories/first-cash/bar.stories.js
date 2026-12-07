import { html } from "../../../app/vendor/htm-preact.js";
import { FirstCashBar } from "../../../app/src/screens/first-cash-ui.js";
import { docs } from "../figma.js";

export default {
  title: "First cash out/Bar",
  parameters: {
    ...docs(
      "The bar to the first cash out, under Home/Top strip for the player of the cash onboarding (the product brief \"Min cashout " +
        "progress bar\"): First cash out, its progress bar (First cash out/Progress bar: the Track at its full length, the Fill as long " +
        "as the cash so far, never under 6 %) with the %, and the $10 in gold with two sparkles. It fills with every cash gain, the bills " +
        "flying to the end of the fill. State Ready (the cash has reached $10): Ready! and Cash out with the amount, the bar full; it " +
        "calls for the tap. Pressed, it opens the Cash out sheet. Gone once the first cash out is made.",
      ["First cash out/Bar", "First cash out/Progress bar"],
    ),
    stage: { w: 1074, h: 110 },
  },
  argTypes: {
    state: { name: "State", control: "inline-radio", options: ["Progress", "Ready"] },
    pct: { name: "Percent", control: { type: "range", min: 0, max: 100 }, if: { arg: "state", eq: "Progress" } },
    amount: { name: "Cash out", control: "text", if: { arg: "state", eq: "Ready" } },
    goal: { name: "Goal", control: "text" },
  },
  args: { state: "Progress", pct: 42, amount: "$10.15", goal: "$10" },
  render: ({ state, pct, amount, goal }) => html`<div class="fc-row" style="margin-top:calc(6 * var(--u))"><${FirstCashBar} ready=${state === "Ready"}
    pct=${pct + "%"} done=${pct / 100} amount=${amount} goal=${goal} onOpen=${() => {}} /></div>`,
};

export const Start = { name: "None done", args: { pct: 0 } };
export const Few = { name: "A few done", args: { pct: 42 } };
export const Ready = { args: { state: "Ready" } };
