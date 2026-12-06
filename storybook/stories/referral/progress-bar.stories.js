import { html } from "../../../app/vendor/htm-preact.js";
import { Segments, ProgressBar } from "../../../app/src/screens/referral-ui.js";
import { docs } from "../figma.js";
import { page, layer, PAGE } from "./rf.js";

export default {
  title: "Referral/Progress bar",
  parameters: {
    ...docs(
      "The referral's bar, in parts, each colour once on its part: the Track (blue/100), the Fill (green/200) and Ready (amber/400, a " +
        "reward to claim). The Pass card places a Track at its full length and a Fill as long as the progress; Referral/Segments is seven " +
        "parts in a row.",
      "Referral/Progress bar",
    ),
    ...PAGE,
  },
  argTypes: {
    part: { name: "Part", control: "inline-radio", options: ["Track", "Fill", "Ready"] },
    pct: { name: "Progress (the Pass card's)", control: { type: "range", min: 0, max: 100 } },
  },
  args: { part: "Fill", pct: 70 },
  render: ({ part, pct }) => page(html`<div class="rf-card sb-pad sb-col">
    <div style="width:calc(110 * var(--u))"><${Segments} states=${[part === "Fill" ? "done" : part === "Ready" ? "ready" : ""]} /></div>
    <${ProgressBar} pct=${pct} />
  </div>`),
};

export const Track = { args: { part: "Track" } };
export const Fill = {};
export const Ready = { args: { part: "Ready" } };
