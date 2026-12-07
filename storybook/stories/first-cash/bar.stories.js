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
    done: { name: "Progress", control: { type: "range", min: 0, max: 1, step: 0.01 }, if: { arg: "state", eq: "Progress" } },
    amount: { name: "Amount", control: "text", if: { arg: "state", eq: "Ready" } },
  },
  args: { state: "Progress", done: 0.42, amount: "$10.15" },
  render: ({ state, done, amount }) => html`<div class="fc-row" style="margin-top:calc(6 * var(--u))"><${FirstCashBar} ready=${state === "Ready"}
    pct=${Math.floor(done * 100) + "%"} done=${done} amount=${amount} goal="$10" onOpen=${() => {}} /></div>`,
};

export const Start = { name: "None done", args: { done: 0 } };
export const Few = { name: "A few done", args: { done: 0.42 } };
export const Ready = { args: { state: "Ready" } };
