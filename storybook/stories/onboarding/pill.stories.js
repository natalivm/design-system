import { html } from "../../../app/vendor/htm-preact.js";
import { Pill, Coins } from "../../../app/src/ui/onboarding-parts.js";
import { docs } from "../figma.js";

export default {
  title: "Onboarding/Pill",
  parameters: {
    ...docs(
      "The light pill. Plain under Mission complete's coins and the no-video line; with the Home's clock and a time (Show time) on the " +
        "2x offer (15 min) and the boost's live clock once it is on. One layout: the clock, then the time, both on the pill's middle.",
      "Onboarding/Pill",
    ),
    stage: { w: 688, h: 142, card: true },
  },
  argTypes: {
    show: { name: "Show time", control: "boolean" },
    time: { name: "Time", control: "text", if: { arg: "show" } },
    w: { name: "Width", control: "inline-radio", options: [648, 617, 373], description: "The offer 648, Mission complete 617, the clock 373" },
  },
  args: { show: true, time: "15 min", w: 648 },
  render: ({ show, time, w }) => html`<${Pill} x=${20} y=${20} w=${w} time=${show ? time : null} />`,
};

export const Offer = {};
export const Clock = { args: { time: "00:14:59", w: 373 }, parameters: { stage: { w: 413, h: 142, card: true } } };
export const WithCoins = {
  name: "Plain, with coins",
  args: { show: false, w: 617 },
  render: ({ w }) => html`<${Pill} x=${20} y=${20} w=${w}><${Coins} x=${38} y=${1} n="1500" /></${Pill}>`,
};
