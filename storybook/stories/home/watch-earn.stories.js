import { html } from "../../../app/vendor/htm-preact.js";
import { WatchEarn } from "../../../app/src/screens/home-cards.js";
import { docs } from "../figma.js";

export default {
  title: "Home/Watch & Earn",
  parameters: docs(
    "Watch & Earn: ten videos open the giftbox. The bar is ten pills (Watch & Earn/Progress bar: the Track's grey pills, the Fill's " +
      "blue ones for the videos watched), the count and what is left; Go! plays a rewarded video and fills one more pill. With all ten " +
      "watched Go! opens the giftbox and the bar starts again. The giftbox wiggles, faster when it is ready (not with reduced motion).",
    ["Home/Watch & Earn", "Watch & Earn/Progress bar"],
  ),
  argTypes: {
    watched: { name: "Count", control: { type: "range", min: 0, max: 10, step: 1 }, description: "Videos watched, of 10 (the line follows)" },
    title: { name: "Title", control: "text" },
    label: { name: "Button label", control: "text" },
    busy: { name: "Video playing", control: "boolean", description: "A rewarded video is playing: Go! waits" },
  },
  args: { watched: 6, title: "Watch & Earn", label: "Go!", busy: false },
  render: ({ watched, title, label, busy }) => html`<${WatchEarn} watched=${watched} title=${title} label=${label} busy=${busy} onGo=${() => {}} />`,
};

export const Default = { name: "6 of 10 (the design)" };
export const None = { name: "None watched", args: { watched: 0 } };
export const Ready = { name: "All ten: the giftbox is ready", args: { watched: 10 } };
