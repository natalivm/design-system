import { html } from "../../../app/vendor/htm-preact.js";
import { DoubleCoins } from "../../../app/src/screens/home-cards.js";
import { docs } from "../figma.js";

export default {
  title: "Home/Double coins",
  parameters: {
    ...docs(
      "Double your coins, right of the streak: the title and the progress on Jakarta Bold 42, the bar (Double coins/Progress bar: the " +
        "Track at full length, the Fill as long as the progress), and the coins and the gold 2x (pictures).",
      ["Home/Double coins", "Double coins/Progress bar"],
    ),
    stage: { w: 777, h: 255 },
  },
  argTypes: {
    title: { name: "Title", control: "text" },
    progress: { name: "Progress", control: "text" },
    done: { name: "Fill", control: { type: "range", min: 0, max: 1, step: 0.01 }, description: "How long the Fill is, of the Track" },
  },
  args: { title: "Double your coins", progress: "200k/400k", done: 304 / 611 },
  render: ({ title, progress, done }) => html`<${DoubleCoins} title=${title} progress=${progress} done=${done} onOpen=${() => {}} />`,
};

export const Default = {};
