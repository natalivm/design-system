import { html } from "../../../app/vendor/htm-preact.js";
import { Banner } from "../../../app/src/screens/home-cards.js";
import { docs } from "../figma.js";

export default {
  title: "Home/Event banner",
  parameters: docs(
    "The Treasure Trove's banner: the forest, the event's title with the time left (Shared/Trove title: Time, a live countdown), the " +
      "mystery box on its shadow (it hops now and then), Get more emeralds and the event's emerald bar (Shared/Emerald bar). It opens " +
      "the Treasure Trove.",
    "Home/Event banner",
  ),
  render: () => html`<${Banner} onOpen=${() => {}} />`,
};

export const Default = {};
