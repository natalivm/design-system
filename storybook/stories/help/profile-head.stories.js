import { html } from "../../../app/vendor/htm-preact.js";
import { ProfileHead } from "../../../app/src/screens/help-ui.js";
import { docs } from "../figma.js";
import { HP } from "./hp.js";

export default {
  title: "Help/Profile head",
  parameters: {
    ...docs("The top of the Profile: the blue picture with the game doodles and its wave, and the avatar (336 across, blue/100, the " +
      "figure blue/400) sitting on the wave.", "Help/Profile head"),
    ...HP,
  },
  render: () => html`<${ProfileHead} />`,
};

export const Default = { name: "Profile head" };
