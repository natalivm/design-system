import { html } from "../../../app/vendor/htm-preact.js";
import { Dots } from "../../../app/src/ui/onboarding-parts.js";
import { docs } from "../figma.js";

export default {
  title: "Onboarding/Dots",
  parameters: {
    ...docs(
      "The three dots, one per task. A dot fills with a check, with a pop, as its task is claimed. The card's are 57 px; the 1, 2, 3 " +
        "at the start shows them big (133 px).",
      "Onboarding/Dots",
    ),
    stage: { w: 263, h: 97, card: true },
  },
  argTypes: { done: { name: "Tasks done", control: { type: "range", min: 0, max: 3, step: 1 }, description: "Figma: Task 1, Task 2, Task 3 on" } },
  args: { done: 1 },
  render: ({ done }, ctx) => html`<${Dots} x=${20} y=${20} done=${done} big=${!!ctx.parameters.big} />`,
};

export const OnTheCard = { name: "On the card" };
export const Big = { name: "Big (the 1, 2, 3)", args: { done: 2 }, parameters: { big: true, stage: { w: 560, h: 173, card: true } } };
