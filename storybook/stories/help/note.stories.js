import { html } from "../../../app/vendor/htm-preact.js";
import { Note } from "../../../app/src/screens/help-ui.js";
import { BY_ID } from "../../../app/src/core/help.js";
import { docs } from "../figma.js";
import { HP } from "./hp.js";

const n = BY_ID.legit.blocks[1];
export default {
  title: "Help/Note",
  parameters: {
    ...docs("The light card of an answer, 977 wide, cyan/50: the orange/450 \"i\" and what is worth knowing (Jakarta Bold 42, then " +
      "Medium 42).", "Help/Note"),
    ...HP,
  },
  argTypes: { title: { name: "Title", control: "text" }, text: { name: "Text", control: "text" } },
  args: { title: n.title, text: n.text },
  render: ({ title, text }) => html`<${Note} title=${title} text=${text} />`,
};

export const Default = { name: "Note" };
