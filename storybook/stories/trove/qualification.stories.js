import { html } from "../../../app/vendor/htm-preact.js";
import { Qualification } from "../../../app/src/screens/trove-popups.js";
import { docs } from "../figma.js";

export default {
  title: "Trove/Qualification",
  parameters: {
    ...docs(
      "The pill that says whether the player qualified for the Treasure Trove (2000 emeralds): Passed in cyan on You're in!, Missed in " +
        "red on Oh no!.",
      "Trove/Qualification",
    ),
    screen: "tp",
    stage: { w: 549, h: 99 },
  },
  argTypes: { status: { name: "Status", control: "inline-radio", options: ["Passed", "Missed"] } },
  args: { status: "Passed" },
  render: ({ status }) => html`<${Qualification} status=${status.toLowerCase()} />`,
};

export const Passed = {};
export const Missed = { args: { status: "Missed" } };
