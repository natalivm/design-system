import { html } from "../../../app/vendor/htm-preact.js";
import { TroveClaim } from "../../../app/src/screens/trove-popups.js";
import { docs } from "../figma.js";

export default {
  title: "Trove/Claim",
  parameters: {
    ...docs(
      "Claim! on You won!: the popup goes and Trove/Prize stays where it was, over the dimmed Home. In the app the money then flies " +
        "from the sack to Cash out, which counts up, with the top strip lit over the dim (in Figma the two streams of money are that flight).",
      "Trove/Claim",
    ),
    screen: "tp",
    stage: { w: 1074, h: 2394, dim: true },
  },
  argTypes: { prize: { name: "Prize (Trove/Prize)", control: "text" } },
  args: { prize: "$0.56" },
  render: ({ prize }) => html`<${TroveClaim} prize=${prize} />`,
};

export const Default = {};
