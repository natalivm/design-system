import { html } from "../../../app/vendor/htm-preact.js";
import { GroupTitle } from "../../../app/src/screens/help-ui.js";
import { docs } from "../figma.js";
import { HP } from "./hp.js";

export default {
  title: "Help/Group title",
  parameters: { ...docs("A group's title on the Profile, Jakarta Bold 48: Application Settings, General Information.", "Help/Group title"), ...HP },
  argTypes: { text: { name: "Text", control: "text" } },
  args: { text: "Application Settings" },
  render: ({ text }) => html`<${GroupTitle} text=${text} />`,
};

export const Default = { name: "Application Settings" };
