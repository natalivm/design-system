import { html } from "../../../app/vendor/htm-preact.js";
import { Missions } from "../../../app/src/screens/home-cards.js";
import { docs } from "../figma.js";

export default {
  title: "Home/Tiles",
  parameters: docs(
    "The three tiles under Watch & Earn: Tasks and the Money Safe with their count and progress bar (Home/Progress bar, Track and Fill), " +
      "and the Roulette with Spin!. Each is a Figma component; the app draws the three in one row. The Roulette's wheel lights up as at a " +
      "fair, the app's own (in Figma the tile is the picture): its sections one after another, clockwise, and the bulbs on its rim in turns. " +
      "None with reduced motion.",
    ["Home/Tile - Tasks", "Home/Tile - Money Safe", "Home/Tile - Roulette", "Home/Progress bar"],
  ),
  argTypes: {
    tasks: { name: "Tasks done", control: { type: "range", min: 0, max: 5, step: 1 }, description: "The Tasks tile's count and bar (of 5)" },
    gems: { name: "Gems", control: { type: "range", min: 5, max: 10, step: 1 }, description: "The Money Safe tile's count and bar (of 10)" },
  },
  args: { tasks: 3, gems: 9 },
  render: ({ tasks, gems }) => html`<${Missions} tasks=${tasks} gems=${gems} onTasks=${() => {}} onSafe=${() => {}} onSpin=${() => {}} />`,
};

export const Default = {};
