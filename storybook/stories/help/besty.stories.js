import { html } from "../../../app/vendor/htm-preact.js";
import { BestyFace } from "../../../app/src/screens/help-ui.js";
import { docs } from "../figma.js";
import { HP } from "./hp.js";

export default {
  title: "Help/Besty",
  parameters: {
    ...docs("Besty's picture: 131 across beside its messages and the dots, 158 with a 5 px white ring in the chat's head. A picture, " +
      "not a vector.", "Help/Besty"),
    ...HP, stage: { w: 200, h: 200 },
  },
  argTypes: { big: { name: "In the head (158, ringed)", control: "boolean" } },
  args: { big: false },
  render: ({ big }) => html`<div style="display:grid;place-items:center;width:100%;height:100%;background:var(--p-blue-550)"><${BestyFace} big=${big} /></div>`,
};

export const Default = { name: "By a message" };
export const Big = { name: "In the chat's head", args: { big: true } };
