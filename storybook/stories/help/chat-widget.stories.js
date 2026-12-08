import { html } from "../../../app/vendor/htm-preact.js";
import { ChatWidget } from "../../../app/src/screens/help-ui.js";
import { docs } from "../figma.js";
import { HP } from "./hp.js";

export default {
  title: "Help/Chat widget",
  parameters: {
    ...docs("The round chat button over All questions and the answers (not the Help home, whose Chat now stays in sight): 235 across, " +
      "green/300 with a 5 px white ring and a shadow, its bubble navy/350 (Help/Icon/Chat Tone=Navy). Option 1, what the app does, keeps it at the bottom right; Option 2 lets the " +
      "player drag it, and it settles on the nearer side where it was let go (the debug menu's Chat button switches).", "Help/Chat widget"),
    ...HP, stage: { w: 280, h: 320 },
  },
  render: () => html`<${ChatWidget} />`,
};

export const Default = { name: "Chat widget" };
