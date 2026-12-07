import { html } from "../../../app/vendor/htm-preact.js";
import { EventCard } from "../../../app/src/screens/events.js";
import { docs } from "../figma.js";

export default {
  title: "Events/Card",
  parameters: {
    ...docs(
      "A month's card on Events: its row (Events/Month row) over its picture. August is the $4,000 Treasure Trove, drawn with the Home " +
        "event banner's pictures and its emerald bar (Trove/Emerald bar); its card opens the event's page. Qualifying: Qualification " +
        "ongoing, the title with its timer (Trove/Title), the hopping box. Qualified (2000 emeralds): Hurry up! Event is on!, Grow your " +
        "share with the share and the timer (Trove/Title, Show = Share), the sack of money, the bar full. July is the Lucky " +
        "Draw, its tickets jumping and flipping with the x2 popping; June is coming soon. On the screen the three come up one after another.",
      "Events/Card",
    ),
    screen: "ev fig go",
    stage: { w: 1038, h: 520 },
  },
  argTypes: {
    month: { name: "Month", control: "inline-radio", options: ["August", "July", "June"] },
    state: { name: "State", control: "inline-radio", options: ["Qualifying", "Qualified"], if: { arg: "month", eq: "August" } },
  },
  args: { month: "August", state: "Qualifying" },
  render: (a) => html`<${EventCard} ...${a} />`,
};

export const August = { name: "August (Qualifying)" };
export const AugustQualified = { name: "August (Qualified)", args: { state: "Qualified" } };
export const July = { args: { month: "July" } };
export const June = { args: { month: "June" } };
