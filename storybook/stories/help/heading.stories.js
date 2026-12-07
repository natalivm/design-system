import { html } from "../../../app/vendor/htm-preact.js";
import { Heading } from "../../../app/src/screens/help-ui.js";
import { docs } from "../figma.js";
import { HP } from "./hp.js";

export default {
  title: "Help/Heading",
  parameters: {
    ...docs("A title on the Help's pages, Jakarta Bold 52 navy/350: Popular questions, All Questions (n questions while searching) and " +
      "the title over each list of an answer.", "Help/Heading"),
    ...HP,
  },
  argTypes: { text: { name: "Text", control: "text" } },
  args: { text: "Popular questions" },
  render: ({ text }) => html`<${Heading} text=${text} />`,
};

export const Default = { name: "Popular questions" };
export const List = { name: "Over an answer's list", args: { text: "How to earn more" } };
