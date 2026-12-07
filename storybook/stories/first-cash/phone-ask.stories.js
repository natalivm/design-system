import { html } from "../../../app/vendor/htm-preact.js";
import { SystemAsk } from "../../../app/src/screens/first-cash-ui.js";
import { docs } from "../figma.js";

export default {
  title: "First cash out/Phone ask",
  parameters: {
    ...docs(
      "The phone's own ask for notifications (Android's), as the app shows it to stand in for the real one: Allow BestPlay to send you " +
        "notifications? Allow: the cash lands on the bar. Don't allow: no cash, and the Turn on alerts card stays on the Home.",
      "First cash out/Phone ask",
    ),
    frame: "screen",
    layout: "padded",
  },
  render: () => html`<${SystemAsk} onAllow=${() => {}} onDeny=${() => {}} />`,
};

export const Default = {};
