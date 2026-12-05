import { html } from "../../../app/vendor/htm-preact.js";
import { Streak } from "../../../app/src/screens/home-cards.js";
import { docs } from "../figma.js";

export default {
  title: "Home/Streak",
  parameters: {
    ...docs("The streak card, left of Double your coins under the event banner: the fire and the day of the streak.", "Home/Streak"),
    stage: { w: 237, h: 255 },
  },
  argTypes: { day: { name: "Day", control: "text" } },
  args: { day: "Day 25" },
  render: ({ day }) => html`<${Streak} day=${day} onOpen=${() => {}} />`,
};

export const Default = {};
