import { html } from "../../../app/vendor/htm-preact.js";
import { Segments } from "../../../app/src/screens/referral-ui.js";
import { docs } from "../figma.js";
import { page, layer, PAGE } from "./rf.js";

const states = (done, ready) => Array.from({ length: 7 }, (_, i) => (i < done ? "done" : i < done + ready ? "ready" : ""));

export default {
  title: "Referral/Segments",
  parameters: {
    ...docs(
      "The 7 milestones in a row, in a friend's row and in Your rewards: each a part of Referral/Progress bar, the Track, the Fill once " +
        "it is done, Ready (amber/400, pulsing) while a reward waits to be claimed.",
      "Referral/Segments",
    ),
    ...PAGE,
  },
  argTypes: { done: { name: "Done", control: { type: "range", min: 0, max: 7 } }, ready: { name: "Ready", control: { type: "range", min: 0, max: 5 } } },
  args: { done: 2, ready: 1 },
  render: ({ done, ready }) => page(html`<div class="rf-card sb-pad"><${Segments} states=${states(done, Math.min(ready, 7 - done))} /></div>`),
};

export const Default = {};
export const AllDone = { name: "All done", args: { done: 7, ready: 0 } };
