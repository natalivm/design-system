import { html } from "../../../app/vendor/htm-preact.js";
import { Timer } from "../../../app/src/screens/leaders.js";
import { docs } from "../figma.js";

export default {
  title: "Leaderboard/Timer",
  parameters: {
    ...docs("The time left in the week's tournament, on the band: the clock and the time. In the app it counts down (core/clock.js).", "Leaderboard/Timer"),
    screen: "ld fig",
    stage: { w: 321, h: 87 },
  },
  argTypes: { time: { name: "Time", control: "text" } },
  args: { time: "22:15:22" },
  render: (a) => html`<${Timer} ...${a} />`,
};

export const Default = {};
