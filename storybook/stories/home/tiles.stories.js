import { html } from "../../../app/vendor/htm-preact.js";
import { Missions } from "../../../app/src/screens/home-cards.js";
import { docs } from "../figma.js";

export default {
  title: "Home/Tiles",
  parameters: docs(
    "The three tiles under Watch & Earn: Tasks and the Money Safe with their count and progress bar (Home/Progress bar, Track and Fill), " +
      "and the Roulette with Spin!. Each is a Figma component; the app draws the three in one row. The Roulette's wheel lights up as at a " +
      "fair, the app's own (in Figma the tile is the picture): its sections one after another, clockwise, and the bulbs on its rim in turns. " +
      "None with reduced motion. With no spins left (No spins: the round's spins by video and any free ones are gone) the wheel is still " +
      "and the button says when the next round comes, the clock and the time (Spin label, counting down) in place of Spin!; the app " +
      "starts it at 02:45:35 (ROUND in core/roulette.js).",
    ["Home/Tile - Tasks", "Home/Tile - Money Safe", "Home/Tile - Roulette", "Home/Progress bar"],
  ),
  argTypes: {
    tasks: { name: "Tasks done", control: { type: "range", min: 0, max: 5, step: 1 }, description: "The Tasks tile's count and bar (of 5)" },
    gems: { name: "Gems", control: { type: "range", min: 5, max: 10, step: 1 }, description: "The Money Safe tile's count and bar (of 10)" },
    noSpins: { name: "No spins", control: "boolean", description: "No spins left: the Roulette is still and shows when the next round comes" },
    spinLabel: { name: "Spin label", control: "text", description: "With No spins: the time until the next round (HH:MM:SS), counting down from it (otherwise the button says Spin!)" },
  },
  args: { tasks: 3, gems: 9, noSpins: false, spinLabel: "02:45:35" },
  render: ({ tasks, gems, noSpins, spinLabel }) => {
    const [h = 0, m = 0, s = 0] = String(spinLabel).split(":").map((n) => parseInt(n, 10) || 0);
    const refresh = noSpins ? Date.now() + (h * 3600 + m * 60 + s) * 1000 : null;
    return html`<${Missions} tasks=${tasks} gems=${gems} refresh=${refresh} onTasks=${() => {}} onSafe=${() => {}} onSpin=${() => {}} />`;
  },
};

export const Default = {};
export const NoSpins = { name: "No spins", args: { noSpins: true } };
