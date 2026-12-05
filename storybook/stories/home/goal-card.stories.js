import { html } from "../../../app/vendor/htm-preact.js";
import { Goal } from "../../../app/src/screens/home-cards.js";
import { docs } from "../figma.js";

export default {
  title: "Home/Goal card",
  parameters: docs("Today's goal, Double your coins: the time left (a live countdown), the progress bar and the count.", "Home/Goal card"),
  render: () => html`<${Goal} onOpen=${() => {}} />`,
};

export const Default = {};
