import { html } from "../../../app/vendor/htm-preact.js";
import { CodeInput } from "../../../app/src/screens/referral-ui.js";
import { docs } from "../figma.js";
import { page, layer, PAGE } from "./rf.js";

export default {
  title: "Referral/Code input",
  parameters: {
    ...docs(
      "Where a friend's code is typed, with Redeem, which waits for a whole code (8 characters and the dash). Empty shows the " +
        "placeholder; Error has the red border (the message is the Redeem box's).",
      "Referral/Code input",
    ),
    ...PAGE,
  },
  argTypes: {
    state: { name: "State", control: "inline-radio", options: ["Empty", "Filled", "Error"] },
    code: { name: "Code", control: "text" },
  },
  args: { state: "Filled", code: "R4XB-82TN" },
  render: ({ state, code }) => page(html`<div class="rf-card sb-pad"><${CodeInput} value=${state === "Empty" ? "" : code} error=${state === "Error"} /></div>`),
};

export const Empty = { args: { state: "Empty" } };
export const Filled = {};
export const Error = { args: { state: "Error", code: "ZZZZ-ZZZZ" } };
