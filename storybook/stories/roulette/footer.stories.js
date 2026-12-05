import { html } from "../../../app/vendor/htm-preact.js";
import { Footer } from "../../../app/src/screens/roulette-parts.js";
import { docs } from "../figma.js";

export default {
  title: "Roulette/Footer",
  parameters: {
    ...docs(
      "The bottom of the Cash Roulette: SPINS AVAILABLE (the spins left in the round, free ones and those by video; it pops when free " +
        "spins land on it), the Roulette/Button and Close x, which does not answer while the wheel turns. At 0 the button shows the " +
        "time until the next round (Clock).",
      "Roulette/Footer",
    ),
    stage: { w: 1080, h: 400, dim: true },
  },
  argTypes: {
    spins: { name: "Spins", control: { type: "number", min: 0 } },
    label: { name: "Button: Label", control: "text" },
    video: { name: "Button: Video", control: "boolean" },
    free: { name: "Button: Free", control: "boolean" },
    spinning: { name: "Button: Spinning", control: "boolean" },
    clock: { name: "Button: Clock", control: "boolean" },
  },
  args: { spins: 3, label: "Spin it!", video: true, free: false, spinning: false, clock: false },
  render: ({ spins, ...button }) => html`<${Footer} spins=${spins} button=${button} onClose=${() => {}} />`,
};

export const SpinByVideo = { name: "Spin by video" };
export const FreeSpin = { name: "Free spin", args: { spins: 4, video: false, free: true } };
export const Spinning = { args: { spins: 2, label: "Spinning…", video: false, spinning: true } };
export const NoSpinsLeft = { name: "No spins left", args: { spins: 0, label: "02:45:35", video: false, clock: true } };
