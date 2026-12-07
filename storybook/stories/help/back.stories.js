import { html } from "../../../app/vendor/htm-preact.js";
import { HelpBack } from "../../../app/src/screens/help-ui.js";
import { docs } from "../figma.js";
import { HP } from "./hp.js";

export default {
  title: "Help/Back",
  parameters: {
    ...docs("The way back on the Help pages: a disc 120 across with the navy arrow, in the top-left corner (41 in). On a picture (the " +
      "Help home's hero, an answer's light blue) the disc is white at 40 %; on the page it is blue/100.", "Help/Back"),
    ...HP, stage: { w: 202, h: 202 },
  },
  argTypes: { background: { name: "Background", control: "inline-radio", options: ["Page", "Picture"] } },
  args: { background: "Page" },
  render: ({ background }) => html`${background === "Picture" && html`<span class="sb-blue"></span>`}<${HelpBack} glass=${background === "Picture"} />`,
};

export const OnPage = { name: "Background=Page" };
export const OnPicture = { name: "Background=Picture", args: { background: "Picture" } };
