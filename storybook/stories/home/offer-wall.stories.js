import { html } from "../../../app/vendor/htm-preact.js";
import { Offer } from "../../../app/src/screens/home-cards.js";
import { docs } from "../figma.js";

export default {
  title: "Home/Offer wall",
  parameters: docs("The offer wall at the end of the Home: unique deals, many games and big payouts.", "Home/Offer wall"),
  render: () => html`<${Offer} onOpen=${() => {}} />`,
};

export const Default = {};
