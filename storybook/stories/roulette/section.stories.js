import { html } from "../../../app/vendor/htm-preact.js";
import { Section, SECTION } from "../../../app/src/screens/roulette-parts.js";
import { docs } from "../figma.js";

export default {
  title: "Roulette/Section",
  parameters: {
    ...docs(
      "One slice of the wheel with its prize: coins (the amount and a coin), cash (the $ amount and the money) or free spins (the number " +
        "and Spins). Its box is the slice, the wheel's centre at the middle of its bottom edge, so the Wheel turns each one by 36 degrees " +
        "times its place; the words read outward, so the one under the pin is upright. Its Wedge is exposed in Figma, to pick the colour. " +
        "Won is the app's, not a Figma property: the section the wheel stopped on lights up twice.",
      "Roulette/Section",
    ),
    stage: { w: SECTION.w, h: SECTION.h, dim: true },
  },
  argTypes: {
    prize: { name: "Prize", control: "inline-radio", options: ["Coins", "Cash", "Spins"] },
    amount: { name: "Amount", control: "text" },
    colour: { name: "Colour (its Wedge)", control: "inline-radio", options: ["Orange", "Red", "Blue", "Purple", "Green"] },
    win: { name: "Won", control: "boolean" },
  },
  args: { prize: "Coins", amount: "1000", colour: "Red", win: false },
  render: ({ prize, amount, colour, win }) => html`<${Section} prize=${prize.toLowerCase()} amount=${amount} colour=${colour.toLowerCase()} win=${win} />`,
};

export const Coins = {};
export const Cash = { args: { prize: "Cash", amount: "$2", colour: "Purple" } };
export const Spins = { args: { prize: "Spins", amount: "3", colour: "Orange" } };
export const Won = { args: { prize: "Coins", amount: "250", colour: "Green", win: true } };
