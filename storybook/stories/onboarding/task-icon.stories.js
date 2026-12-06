import { html } from "../../../app/vendor/htm-preact.js";
import { TaskIcon } from "../../../app/src/ui/onboarding-parts.js";
import { docs } from "../figma.js";

const KIND = { Welcome: "pile", Domino: "domino", WaterSort: "watersort" };

export default {
  title: "Onboarding/Task icon",
  parameters: {
    ...docs(
      "A task's icon on its row of the tasks card: the welcome bonus (the coin pile on blue), Domino and Water Sort (the games' icons). " +
        "Three small components in Figma, one per task; the flow says which a task has (icon in design-system/onboarding-flow.json).",
      ["Onboarding/Task icon/Welcome", "Onboarding/Task icon/Domino", "Onboarding/Task icon/WaterSort"],
    ),
    stage: { w: 187, h: 187 },
  },
  argTypes: { kind: { name: "Icon", control: "inline-radio", options: Object.keys(KIND) } },
  args: { kind: "Welcome" },
  // the icon is placed where the task row has it (30, 125): here it is moved back to its stage's corner
  render: ({ kind }) => html`<div class="sb-at" style="--ax:-30;--ay:-125"><${TaskIcon} kind=${KIND[kind]} /></div>`,
};

export const Welcome = {};
export const Domino = { args: { kind: "Domino" } };
export const WaterSort = { args: { kind: "WaterSort" } };
