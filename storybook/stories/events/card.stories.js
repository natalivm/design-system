import { html } from "../../../app/vendor/htm-preact.js";
import { EventCard } from "../../../app/src/screens/events.js";
import { docs } from "../figma.js";

export default {
  title: "Events/Card",
  parameters: {
    ...docs(
      "A month's card on Events: its row (Events/Month row) over its picture. August is the $4,000 Treasure Trove, drawn with the Home " +
        "event banner's pictures, its title with no timer (Trove/Title), its hopping box and the emerald bar (Trove/Emerald bar); its card opens the event's page. July is the Lucky " +
        "Draw, its tickets jumping and flipping with the x2 popping; June is coming soon. On the screen the three come up one after another.",
      "Events/Card",
    ),
    screen: "ev fig go",
    stage: { w: 1038, h: 520 },
  },
  argTypes: { month: { name: "Month", control: "inline-radio", options: ["August", "July", "June"] } },
  args: { month: "August" },
  render: (a) => html`<${EventCard} ...${a} />`,
};

export const August = {};
export const July = { args: { month: "July" } };
export const June = { args: { month: "June" } };
