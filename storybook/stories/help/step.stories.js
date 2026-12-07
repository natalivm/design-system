import { html } from "../../../app/vendor/htm-preact.js";
import { Step } from "../../../app/src/screens/help-ui.js";
import { docs } from "../figma.js";
import { HP } from "./hp.js";

export default {
  title: "Help/Step",
  parameters: {
    ...docs("A line of a list in an answer: the blue/550 circle with its number (Jakarta Bold 52) for steps to follow, or the green/300 " +
      "circle with a tick (Check) for things that are so; the words (Medium 42, **bold** where the answer says), a grey/100 line under " +
      "all but the last.", "Help/Step"),
    ...HP,
  },
  argTypes: {
    n: { name: "Number", control: "text" },
    check: { name: "Check", control: "boolean" },
    text: { name: "Text", control: "text" },
    divider: { name: "Divider", control: "boolean" },
  },
  args: { n: "1", check: false, text: "The more games you play, the **bigger the reward**.", divider: true },
  render: ({ n, check, text, divider }) => html`<ol class="hp-steps"><${Step} n=${n} check=${check} text=${text} divider=${divider} /></ol>`,
};

export const Numbered = { name: "Numbered" };
export const Checked = { name: "Check", args: { check: true, text: "Payouts go out every **4 hours**, with **no minimum**." } };
