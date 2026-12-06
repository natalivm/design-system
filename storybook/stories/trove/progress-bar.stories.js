import { html } from "../../../app/vendor/htm-preact.js";
import { TroveBar } from "../../../app/src/ui/emerald-bar.js";
import { docs } from "../figma.js";

export default {
  title: "Trove/Progress bar",
  parameters: {
    ...docs(
      "The Treasure Trove's bar, in two parts: the Track at its full length and the Fill, as long as the count. Each colour lives once, " +
        "on its part. The Trove's header places them (767 long), and so does the emerald bar of the Home event banner and the Events " +
        "August card (Trove/Emerald bar, 420 long).",
      "Trove/Progress bar",
    ),
    screen: "tt fig",
    stage: { w: 767, h: 63 },
  },
  argTypes: { part: { name: "Part", control: "inline-radio", options: ["Track", "Fill"] } },
  args: { part: "Track" },
  render: ({ part }) => html`<${TroveBar} part=${part} w=${part === "Track" ? 767 : 375} h=${62.9} />`,
};

export const Track = {};
export const Fill = { args: { part: "Fill" } };
