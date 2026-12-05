import { html } from "../../../app/vendor/htm-preact.js";
import { Missions } from "../../../app/src/screens/home-cards.js";
import { docs } from "../figma.js";

export default {
  title: "Home/Tiles",
  parameters: docs(
    "The three tiles under the goal: Tasks and the Money Safe with their count and progress bar (Home/Progress bar, Track and Fill), " +
      "and the Roulette with Spin!. Each is a Figma component; the app draws the three in one row.",
    ["Home/Tile - Tasks", "Home/Tile - Money Safe", "Home/Tile - Roulette", "Home/Progress bar"],
  ),
  render: () => html`<${Missions} onTasks=${() => {}} onSafe=${() => {}} onSpin=${() => {}} />`,
};

export const Default = {};
