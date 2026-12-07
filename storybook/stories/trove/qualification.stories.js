import { html } from "../../../app/vendor/htm-preact.js";
import { Qualification } from "../../../app/src/ui/qualification.js";
import { docs } from "../figma.js";

const SIZE = { Passed: [549, 99], Missed: [549, 99], Ended: [331, 79] };

export default {
  title: "Trove/Qualification",
  parameters: {
    ...docs(
      "The pill that says where the player is with the Treasure Trove: Qualification Passed in cyan on You’re in! (2000 emeralds), " +
        "Qualification Missed in red on Oh, no!, and Event Ended, smaller, under the event's title once it has ended: on Previous " +
        "rewards (Trove/Header's Ended) and on the Home event banner until the next event starts (Home/Event banner's Ended).",
      "Trove/Qualification",
    ),
    screen: "tp",
    stage: { w: 549, h: 99 },
  },
  argTypes: { status: { name: "Status", control: "inline-radio", options: Object.keys(SIZE) } },
  args: { status: "Passed" },
  render: ({ status }) => html`<${Qualification} status=${status.toLowerCase()} />`,
};

export const Passed = {};
export const Missed = { args: { status: "Missed" } };
export const Ended = { name: "Event Ended", args: { status: "Ended" } };
