import { html } from "../../../app/vendor/htm-preact.js";
import { Button } from "../../../app/src/screens/roulette-parts.js";
import { docs } from "../figma.js";

export default {
  title: "Roulette/Button",
  parameters: {
    ...docs(
      "Spin it!: blue, with the video icon after the words when a rewarded video pays for the spin, or the green Free ribbon on its left " +
        "for a free spin. While the wheel turns it is grey, says Spinning… and does not answer. One component: only layers turn on and off.",
      "Roulette/Button",
    ),
    stage: { w: 857, h: 224, dim: true },
  },
  argTypes: {
    label: { name: "Label", control: "text" },
    video: { name: "Video", control: "boolean" },
    free: { name: "Free", control: "boolean" },
    spinning: { name: "Spinning", control: "boolean" },
  },
  args: { label: "Spin it!", video: true, free: false, spinning: false },
  render: ({ label, video, free, spinning }) => html`<${Button} x=${20} y=${20} label=${label} video=${video} free=${free} spinning=${spinning} onClick=${() => {}} />`,
};

export const SpinByVideo = { name: "Spin by video" };
export const FreeSpin = { name: "Free spin", args: { video: false, free: true } };
export const Spinning = { args: { label: "Spinning…", video: false, spinning: true } };
