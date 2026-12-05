import { html } from "../../../app/vendor/htm-preact.js";
import { Starburst } from "../../../app/src/ui/onboarding-parts.js";
import { docs } from "../figma.js";

export default {
  title: "Onboarding/Starburst",
  parameters: {
    ...docs(
      "Kind=Word: the starburst with its word, tilted as in Figma: Boost! on the offer and on Double Time, It’s ON once the boost is on. " +
        "On the boost card it throbs slowly. Kind=2x coins: the badge the Tasks and Roulette tiles and the ad wear while the 2x boost is " +
        "on (2x and the Home's coin on a smaller star); it pops in, then throbs.",
      "Onboarding/Starburst",
    ),
    stage: { w: 340, h: 330, card: true },
  },
  argTypes: {
    kind: { name: "Kind", control: "inline-radio", options: ["word", "2x coins"], labels: { word: "Word", "2x coins": "2x coins" } },
    word: { name: "Word", control: "text", if: { arg: "kind", eq: "word" } },
  },
  args: { kind: "word", word: "Boost!" },
  render: ({ kind, word }) => html`<${Starburst} x=${20} y=${20} kind=${kind} word=${word} />`,
};

export const Boost = {};
export const ItsOn = { name: "It’s ON", args: { word: "It’s ON" } };
export const TwoXCoins = { name: "2x coins (the tiles' badge)", args: { kind: "2x coins" }, parameters: { stage: { w: 216, h: 210, card: true } } };
