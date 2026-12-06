import { html } from "../../../app/vendor/htm-preact.js";
import { GameCard } from "../../../app/src/screens/trove.js";
import { GAMES } from "../../../app/src/screens/home-cards.js";
import { docs } from "../figma.js";

// the Home's first game of each speed: its picture
const SPEED = { Hyper: "hyper", Fast: "fast", Slow: "slow" };
const first = (speed) => GAMES.find((g) => g.speed === speed && !g.logo);

export default {
  title: "Trove/Game card",
  parameters: {
    ...docs(
      "A game on the Treasure Trove, under Play games to get more emeralds: the Home's picture in its emerald version, a dark bar at the foot with 3, 2 or 1 " +
        "emeralds for how fast the game earns (Hyper, Fast, Slow), and the speed. Logo puts the game's logo on its picture (Ball Sort Puzzle).",
      "Trove/Game card",
    ),
    screen: "tt fig",
    stage: { w: 1006, h: 506 },
  },
  argTypes: {
    speed: { name: "Speed", control: "inline-radio", options: Object.keys(SPEED) },
    logo: { name: "Logo", control: "boolean" },
  },
  args: { speed: "Hyper", logo: false },
  render: ({ speed, logo }) => {
    const g = logo ? GAMES.find((x) => x.logo) : first(SPEED[speed]);
    return html`<${GameCard} name=${g.name} art=${g.art} speed=${SPEED[speed]} logo=${logo} />`;
  },
};

export const Hyper = {};
export const Fast = { args: { speed: "Fast" } };
export const Slow = { args: { speed: "Slow" } };
export const Logo = { args: { speed: "Fast", logo: true } };
