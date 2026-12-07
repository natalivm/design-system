import { html } from "../../../app/vendor/htm-preact.js";
import { PopupCard } from "../../../app/src/screens/trove-popups.js";
import { docs } from "../figma.js";

export default {
  title: "Trove/Popup card",
  parameters: {
    ...docs(
      "The card every Treasure Trove popup sits on: dark green, rounded, the emerald forest and its green hill over the top (a picture, " +
        "square: the card rounds it).",
      "Trove/Popup card",
    ),
    screen: "tp",
    stage: { w: 956, h: 1406 },
  },
  render: () => html`<${PopupCard} x=${0} y=${0} />`,
};

export const Default = {};
