import { html } from "../../../app/vendor/htm-preact.js";
import { Band } from "../../../app/src/ui/screen-head.js";
import { docs } from "../figma.js";

export default {
  title: "Shared/Band",
  parameters: {
    ...docs(
      "The band under the header picture of Events, the Leaderboard, Tasks and the Money Safe, in the screen's band colour " +
        "(--band, which the screen sets). It stays still when the screen opens. What sits on it is the screen's own: a line, or the Leaderboard's timer.",
      "Band",
    ),
    screen: "ev fig",
    stage: { w: 1074, h: 118 },
  },
  argTypes: {
    show: { name: "Show text", control: "boolean" },
    text: { name: "Text", control: "text", if: { arg: "show" } },
  },
  args: { show: true, text: "Win real rewards" },
  render: ({ show, text }) => html`<${Band}>${show ? html`<p class="t c" style="--x:290;--y:16;--w:533;--fs:52">${text}</p>` : null}</${Band}>`,
};

export const WithText = { name: "With text" };
export const Plain = { args: { show: false } };
