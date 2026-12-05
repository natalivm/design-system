import { html } from "../../../app/vendor/htm-preact.js";
import { Ad } from "../../../app/src/screens/home-cards.js";
import { docs } from "../figma.js";

export default {
  title: "Home/Ad banner",
  parameters: docs("Watch a video and get 50,000 coins. A picture with the amount and the coin on it.", "Home/Ad banner"),
  render: () => html`<${Ad} onOpen=${() => {}} />`,
};

export const Default = {};
