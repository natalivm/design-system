import { html } from "../../../app/vendor/htm-preact.js";
import { InfoRow } from "../../../app/src/screens/cashout-ui.js";
import { FLOW } from "../../../app/src/core/cashout-flow.js";
import { docs } from "../figma.js";

export default {
  title: "Cash out/InfoRow",
  parameters: {
    ...docs(
      "The tip under the AmountHero: the bulb (Icon/Tip) and when the stars next turn into rewards, the time in bold. Its time follows " +
        "the Home's Convert in, by the minute.",
      "InfoRow",
    ),
    points: { w: 361 },
  },
  render: () => html`<${InfoRow} text=${FLOW.info.replace("{convert}", "3h 45m")} />`,
};

export const Default = {};
