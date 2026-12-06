import { html } from "../../../app/vendor/htm-preact.js";
import { SafeHeader } from "../../../app/src/screens/tasks.js";
import { docs } from "../figma.js";

export default {
  title: "Money Safe/Header",
  parameters: {
    ...docs(
      "The top of the Money Safe: the picture with the title, the safe (its own picture, cut out of the header's: it lands with a little " +
        "squash, then wiggles every few seconds), and the band with its line and the Gem bar (Money Safe/Gem bar). At 10 of 10 the band " +
        "says the safe is ready.",
      "Money Safe/Header",
    ),
    screen: "tk fig go tk-safe",
    stage: { w: 1080, h: 551 },
  },
  argTypes: {
    label: { name: "Label", control: "text" },
    gems: { name: "Gems", control: { type: "range", min: 5, max: 10, step: 1 }, description: "The Gem bar's variant (Gems = 5 to 10)" },
  },
  args: { label: "Open a safe", gems: 5 },
  render: (a) => html`<${SafeHeader} ...${a} />`,
};

export const NoneDone = { name: "None done" };
export const AFewDone = { name: "A few done", args: { gems: 7 } };
export const Ready = { args: { label: "Safe is ready", gems: 10 } };
