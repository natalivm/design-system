import { html } from "../../../app/vendor/htm-preact.js";
import { RewardsSummary } from "../../../app/src/screens/referral-ui.js";
import { docs } from "../figma.js";
import { page, layer, PAGE } from "./rf.js";

export default {
  title: "Referral/Rewards summary",
  parameters: {
    ...docs("Your rewards, on the invite hub once your friend's code is in: how many of the 7 gifts are claimed; a tap opens the welcome bonus.", "Referral/Rewards summary"),
    ...PAGE,
  },
  argTypes: { count: { name: "Count", control: "text" }, done: { name: "Done", control: { type: "range", min: 0, max: 7 } } },
  args: { count: "2/7", done: 2 },
  render: ({ count, done }) => page(html`<${RewardsSummary} count=${count} states=${Array.from({ length: 7 }, (_, i) => (i < done ? "done" : ""))} />`),
};

export const Default = {};
