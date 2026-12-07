import { html } from "../../../app/vendor/htm-preact.js";
import { Typing } from "../../../app/src/screens/help-ui.js";
import { docs } from "../figma.js";
import { HP } from "./hp.js";

export default {
  title: "Help/Typing",
  parameters: {
    ...docs("Besty writing: its picture and a blue/50 bubble of three blue/400 dots that bob in turn (still, with reduced motion).", "Help/Typing"),
    ...HP,
  },
  render: () => html`<div class="hp-log"><${Typing} /></div>`,
};

export const Default = { name: "Typing" };
