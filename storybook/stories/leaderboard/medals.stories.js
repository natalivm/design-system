import { html } from "../../../app/vendor/htm-preact.js";
import { Medals } from "../../../app/src/screens/leaders.js";
import { docs } from "../figma.js";

export default {
  title: "Leaderboard/Medals",
  parameters: {
    ...docs("Your medals this week, in the light pill on the band (here on the band's blue, as in the app).", "Leaderboard/Medals"),
    screen: "ld fig",
    stage: { w: 321, h: 87 },
  },
  argTypes: { medals: { name: "Medals", control: "text" } },
  args: { medals: "9,999" },
  render: (a) => html`<div class="band sb-band"></div><${Medals} ...${a} />`,
};

export const Default = {};
