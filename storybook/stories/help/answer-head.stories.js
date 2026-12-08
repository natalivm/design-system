import { html } from "../../../app/vendor/htm-preact.js";
import { AnswerHead } from "../../../app/src/screens/help-ui.js";
import { BY_ID } from "../../../app/src/core/help.js";
import { docs } from "../figma.js";
import { HP, ICONS } from "./hp.js";

export default {
  title: "Help/Answer head",
  parameters: {
    ...docs("The top of an answer: 585 tall, blue/150 at 15 % fading to blue/50 at 74 %, Back, the question's picture (302 x 292, its shadow) and, " +
      "centred beside it, the title (Jakarta Bold 60) and what the answer says in a line (Medium 48, blue/650: 6:1 on the light blue).", "Help/Answer head"),
    ...HP,
  },
  argTypes: {
    icon: { name: "Icon", control: "select", options: ICONS },
    title: { name: "Title", control: "text" },
    sub: { name: "Subtitle", control: "text" },
  },
  args: { icon: "coins", title: BY_ID.coins.title, sub: BY_ID.coins.sub },
  render: ({ icon, title, sub }) => html`<${AnswerHead} icon=${icon} title=${title} sub=${sub} />`,
};

export const Default = { name: "Answer head" };
export const Long = { name: "A long title", args: { icon: "details", title: BY_ID.details.title, sub: BY_ID.details.sub } };
