import { html } from "../../../app/vendor/htm-preact.js";
import { Banner } from "../../../app/src/screens/home-cards.js";
import { docs } from "../figma.js";

export default {
  title: "Home/Event banner",
  parameters: docs(
    "The Treasure Trove's banner: the forest, the title, the time to the event (a live countdown), the mystery box (it hops now and " +
      "then) and the event's emerald bar (Shared/Emerald bar). It opens the Treasure Trove.",
    "Home/Event banner",
  ),
  render: () => html`<${Banner} onOpen=${() => {}} />`,
};

export const Default = {};
