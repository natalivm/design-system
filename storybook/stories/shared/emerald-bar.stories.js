import { html } from "../../../app/vendor/htm-preact.js";
import { EmeraldBar } from "../../../app/src/ui/emerald-bar.js";
import { docs } from "../figma.js";

export default {
  title: "Shared/Emerald bar",
  parameters: {
    ...docs(
      "The event's emerald bar: the emerald, the Treasure Trove's bar (Track and Fill, in the Trove's colours) and the count. One " +
        "component for the Home event banner, the Events August card and the Treasure Trove's header.",
      "Trove/Emerald bar",
    ),
    stage: { w: 486, h: 109 },
  },
  argTypes: { count: { name: "Count", control: "text" } },
  args: { count: "1000 /  2000" },
  // the Fill is as long as the count says (the emeralds alone, once 2000 qualify: full)
  render: ({ count }) => {
    const m = /^(\d+)\s*\/\s*(\d+)$/.exec(count.trim());
    return html`<${EmeraldBar} x=${0} y=${0} count=${count} done=${m ? m[1] / m[2] : 1} />`;
  },
};

export const Default = {};
export const Qualified = { args: { count: "2750" } };
