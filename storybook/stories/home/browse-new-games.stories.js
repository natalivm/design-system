import { html } from "../../../app/vendor/htm-preact.js";
import { Games } from "../../../app/src/screens/home-cards.js";
import snap, { docs } from "../figma.js";

export default {
  title: "Home/Browse New Games",
  parameters: docs(
    "A section title, then the game cards: each game's picture, how fast it pays (its tag) and what it has paid. The Treasure Trove " +
      "lists the same games.",
    ["Home/Section title", ...Object.keys(snap.components).filter((k) => k.startsWith("Home/Game card - "))],
  ),
  render: () => html`<${Games} onOpen=${() => {}} />`,
};

export const Default = {};
