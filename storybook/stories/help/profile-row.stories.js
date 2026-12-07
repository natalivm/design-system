import { html } from "../../../app/vendor/htm-preact.js";
import { ProfileRow } from "../../../app/src/screens/help-ui.js";
import { docs } from "../figma.js";
import { HP } from "./hp.js";

export default {
  title: "Help/Profile row",
  parameters: {
    ...docs("A row of the Profile's settings: Title (Jakarta Bold 36), Subtitle (Medium 28, grey/500), the chevron, and a grey/100 line " +
      "under every row but a group's last.", "Help/Profile row"),
    ...HP,
  },
  argTypes: {
    title: { name: "Title", control: "text" },
    sub: { name: "Subtitle", control: "text" },
    divider: { name: "Divider", control: "boolean" },
  },
  args: { title: "Help Center", sub: "Quick fixes for the most common questions", divider: true },
  render: ({ title, sub, divider }) => html`<ul class="hp-rows"><${ProfileRow} title=${title} sub=${sub} divider=${divider} /></ul>`,
};

export const Default = { name: "Profile row" };
export const Last = { name: "Last of a group", args: { title: "Privacy Policy", sub: "How we handle your data", divider: false } };
