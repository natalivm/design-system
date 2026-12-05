import { html } from "../../../app/vendor/htm-preact.js";
import { Rim, G } from "../../../app/src/screens/roulette-parts.js";
import { docs } from "../figma.js";

export default {
  title: "Roulette/Rim",
  parameters: {
    ...docs(
      "The gold ring over the wheel's edge; it stays still while the Wheel turns under it. Glow (a pink ring outside the gold, blurred), " +
        "Shade (the shadow the ring throws on the disc), Gold (the bevel, a radial gradient of the palette's golds) and the 14 " +
        "Roulette/Light. Lights is the app's, not a Figma property: at rest the two halves blink in turn, they chase while the wheel " +
        "turns and all flash when it stops.",
      "Roulette/Rim",
    ),
    stage: { w: G.box, h: G.box, dim: true },
  },
  argTypes: { lights: { name: "Lights", control: "inline-radio", options: ["At rest", "Turning", "Stopped"] } },
  args: { lights: "At rest" },
  render: ({ lights }) => html`<${Rim} lights=${{ "At rest": "", Turning: "chase", Stopped: "win" }[lights]} />`,
};

export const Default = {};
export const Turning = { args: { lights: "Turning" } };
