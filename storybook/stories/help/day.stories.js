import { html } from "../../../app/vendor/htm-preact.js";
import { Day } from "../../../app/src/screens/help-ui.js";
import { docs } from "../figma.js";
import { HP } from "./hp.js";

export default {
  title: "Help/Day",
  parameters: { ...docs("The day over the chat: TODAY (Jakarta Medium 42, grey/500: 5:1 on white) between two grey/100 lines.", "Help/Day"), ...HP },
  argTypes: { day: { name: "Day", control: "text" } },
  args: { day: "TODAY" },
  render: ({ day }) => html`<div class="hp-log"><${Day} day=${day} /></div>`,
};

export const Default = { name: "TODAY" };
