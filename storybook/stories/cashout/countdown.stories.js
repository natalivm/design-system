import { html } from "../../../app/vendor/htm-preact.js";
import { Countdown } from "../../../app/src/screens/cashout-ui.js";
import { FLOW } from "../../../app/src/core/cashout-flow.js";
import { docs } from "../figma.js";

const seconds = (t) => String(t).split(":").reduce((a, n) => a * 60 + (Number(n) || 0), 0);

export default {
  title: "Cash out/Countdown",
  parameters: {
    ...docs(
      "The time left while the last payout converts, in the AmountHero's place on the sheet; on the Home it counts down every second. " +
        "The app draws Size = Card; Inline (the clock alone, in a line) is in Figma only.",
      "Countdown",
    ),
    points: { w: 361 },
  },
  argTypes: { time: { name: "Time text", control: "text" } },
  args: { time: "3:14:03" },
  render: ({ time }) => html`<${Countdown} caption=${FLOW.sheets.pending.eyebrow} time=${time} left=${seconds(time)} />`,
};

export const Card = {};
