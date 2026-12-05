import { html } from "../../../app/vendor/htm-preact.js";
import { RouletteLayer } from "../../../app/src/screens/roulette-ui.js";
import { roulette, SCENARIOS } from "../../../app/src/core/roulette.js";
import { docs, link } from "../figma.js";

const names = Object.fromEntries(Object.entries(SCENARIOS).map(([id, sc]) => [sc.name, id]));

export default {
  title: "Roulette/Cash Roulette",
  parameters: {
    ...docs(
      `The whole layer, as the Home's Roulette tile opens it ([the seven states in Figma](${link("31955:867")}), page "Home - Roulette"): the ` +
        "title, the wheel built from its parts, the Super Spin bar, SPINS AVAILABLE, the button and Close x, over the dim. Spin it! " +
        "with the video icon plays the rewarded video first (Rewarded video over the dim, as in the onboarding, for 1.9 seconds); " +
        "then, or at once for a free spin, the wheel turns: a short pull back, a fast turn that slows down over five and a half seconds, a little past the stop and " +
        "back, the pin ticking and the lights chasing, then the section that won lights up. A round is three spins by video (and the free " +
        "spins won); with none left the button shows the time until the next round. State is the debug menu's.",
      ["Roulette/Dim", "Roulette/Wheel", "Roulette/Rim", "Roulette/Pin", "Roulette/Super Spin", "Roulette/Footer"],
    ),
    frame: "screen",
    layout: "padded",
  },
  argTypes: { state: { name: "State", control: "select", options: Object.keys(names) } },
  args: { state: SCENARIOS.video.name },
  render: ({ state }) => {
    roulette.start(names[state]);
    return html`<${RouletteLayer} />`;
  },
};

export const SpinByVideo = { name: "Spin by video, 3/10" };
export const FreeSpin = { name: "Free spin, 4/10", args: { state: SCENARIOS.free.name } };
export const NoSpinsLeft = { name: "No spins left, 3/10", args: { state: SCENARIOS.out.name } };
export const NoneDone = { name: "None done, 0/10", args: { state: SCENARIOS.none.name } };
export const AllDone = { name: "All done, 10/10", args: { state: SCENARIOS.full.name } };
