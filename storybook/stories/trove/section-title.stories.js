import { html } from "../../../app/vendor/htm-preact.js";
import { SectionTitle } from "../../../app/src/screens/trove.js";
import { docs } from "../figma.js";

export default {
  title: "Trove/Section title",
  parameters: {
    ...docs("The line over the Treasure Trove's games, white on the page's dark green.", "Trove/Section title"),
    screen: "tt fig",
    stage: { w: 902, h: 88 },
  },
  argTypes: { title: { name: "Title", control: "text" } },
  args: { title: "Play games to get more emeralds" },
  render: (a) => html`<${SectionTitle} ...${a} />`,
};

export const Default = {};
