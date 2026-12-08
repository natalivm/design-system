import { html } from "../../../app/vendor/htm-preact.js";
import { ProfileFoot } from "../../../app/src/screens/help-ui.js";
import { docs } from "../figma.js";
import { HP } from "./hp.js";

export default {
  title: "Help/Profile foot",
  parameters: {
    ...docs("The bottom of the Profile (Jakarta Medium 36, grey/500: 13 pt on a phone): the User ID, which Besty gives to the support team, and the app's " +
      "version (the design's; the app has none of its own yet). The ID can be selected to copy it.", "Help/Profile foot"),
    ...HP,
  },
  argTypes: { id: { name: "User ID", control: "text" }, version: { name: "Version", control: "text" } },
  args: { id: "277660b5-520e-42f4-a997-e973753175ce", version: "v1.7.2" },
  render: (a) => html`<${ProfileFoot} ...${a} />`,
};

export const Default = { name: "Profile foot" };
