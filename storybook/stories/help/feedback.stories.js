import { html } from "../../../app/vendor/htm-preact.js";
import { Feedback } from "../../../app/src/screens/help-ui.js";
import { docs } from "../figma.js";
import { HP } from "./hp.js";

export default {
  title: "Help/Feedback",
  parameters: {
    ...docs("Did this fix it?, at the end of every answer: YES! and NO (275 x 116, Jakarta Bold 42). YES! and the happy fox thanks the " +
      "player; NO opens the chat with Besty, which knows which answer did not help, and coming back the sad fox offers it again. Change " +
      "answer asks once more. The app remembers the answer while it is open.", "Help/Feedback"),
    ...HP,
  },
  argTypes: { state: { name: "State", control: "inline-radio", options: ["Ask", "Yes", "No"] } },
  args: { state: "Ask" },
  render: ({ state }) => html`<${Feedback} state=${state} />`,
};

export const Ask = { name: "State=Ask" };
export const Yes = { name: "State=Yes", args: { state: "Yes" } };
export const No = { name: "State=No", args: { state: "No" } };
