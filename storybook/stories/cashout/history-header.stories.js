import { html } from "../../../app/vendor/htm-preact.js";
import { HistoryHeader } from "../../../app/src/screens/cashout-ui.js";
import { docs } from "../figma.js";

export default {
  title: "Cash out/HistoryHeader",
  parameters: { ...docs("The top of the History: Back on the left, back to the sheet, and the title in the middle.", "HistoryHeader"), points: { w: 361 } },
  render: () => html`<${HistoryHeader} />`,
};

export const Default = {};
