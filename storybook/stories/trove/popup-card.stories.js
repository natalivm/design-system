import { html } from "../../../app/vendor/htm-preact.js";
import { PopupCard } from "../../../app/src/screens/trove-popups.js";
import { docs } from "../figma.js";

export default {
  title: "Trove/Popup card",
  parameters: {
    ...docs(
      "The card every Treasure Trove popup sits on: dark green, rounded. With Forest (You won!) the emerald forest over its " +
        "top and its hill, turned over, fading from green into the card; the others, Get More! too, have the event's header on their top instead.",
      "Trove/Popup card",
    ),
    screen: "tp",
    stage: { w: 956, h: 1406 },
  },
  argTypes: { forest: { name: "Forest", control: "boolean" } },
  args: { forest: true },
  render: ({ forest }) => html`<${PopupCard} forest=${forest} x=${0} y=${0} />`,
};

export const Forest = {};
export const Plain = { name: "No forest", args: { forest: false } };
