import { html } from "../../../app/vendor/htm-preact.js";
import { MoreLink } from "../../../app/src/screens/help-ui.js";
import { docs } from "../figma.js";
import { HP } from "./hp.js";

export default {
  title: "Help/More link",
  parameters: { ...docs("See all questions, under the Help home's six (Jakarta Bold 48, blue/550): it opens All questions.", "Help/More link"), ...HP },
  argTypes: { text: { name: "Text", control: "text" } },
  args: { text: "See all questions" },
  render: ({ text }) => html`<${MoreLink} text=${text} />`,
};

export const Default = { name: "See all questions" };
