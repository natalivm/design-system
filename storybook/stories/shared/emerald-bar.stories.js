import { html } from "../../../app/vendor/htm-preact.js";
import { EmeraldBar } from "../../../app/src/ui/emerald-bar.js";
import { docs } from "../figma.js";

export default {
  title: "Shared/Emerald bar",
  parameters: {
    ...docs(
      "The event's emerald bar: the emerald, the Treasure Trove's bar (Track and Fill, in the Trove's colours) and the count, from " +
        "0 / 2000 as the event starts. Fill is on once there are emeralds, as long as the count. One component for the Home event " +
        "banner, the Events August card, the Treasure Trove's header and its intro and Get More popups. Its emerald sparkles (the " +
        "app's animation; still with reduced motion).",
      "Trove/Emerald bar",
    ),
    stage: { w: 486, h: 109 },
  },
  argTypes: {
    count: { name: "Count", control: "text" },
    fill: { name: "Fill", control: "boolean", description: "The Fill is on (there are emeralds)" },
  },
  args: { count: "0 /  2000", fill: false },
  // the Fill, when on, is as long as the count says (the emeralds alone, once 2000 qualify: full)
  render: ({ count, fill }) => {
    const m = /^(\d+)\s*\/\s*(\d+)$/.exec(String(count ?? "").trim());
    return html`<${EmeraldBar} x=${0} y=${0} count=${count} done=${!fill ? 0 : m ? m[1] / m[2] : 1} />`;
  },
};

export const Default = { name: "From the start" };
export const AFew = { name: "A few collected", args: { count: "1250 /  2000", fill: true } };
export const Qualified = { args: { count: "2750", fill: true } };
