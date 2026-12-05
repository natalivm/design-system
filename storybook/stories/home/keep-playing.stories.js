import { html } from "../../../app/vendor/htm-preact.js";
import { Recent } from "../../../app/src/screens/home-cards.js";
import { docs } from "../figma.js";

export default {
  title: "Home/Keep Playing",
  parameters: docs("The games played last, as a row of tiles under a section title.", "Home/Keep Playing"),
  render: () => html`<${Recent} onOpen=${() => {}} />`,
};

export const Default = {};
