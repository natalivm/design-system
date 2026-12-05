import { html } from "../../../app/vendor/htm-preact.js";
import { HeadTitle } from "../../../app/src/ui/screen-head.js";
import { docs } from "../figma.js";

export default {
  title: "Shared/Screen title",
  parameters: {
    ...docs(
      "The big title on the header picture of Events and the Leaderboard. Real text, not a picture: Baloo, white, with Figma's 5 px " +
        "gradient stroke outside the letters and a hard shadow 4 px down, both in CSS. The line break is where the app breaks it. " +
        "Shown on the header picture of each.",
      "Screen title",
    ),
    screen: "ev fig",
    stage: { w: 1074, h: 553 },
  },
  argTypes: { title: { name: "Title", control: "text", description: "One line per line of the title" } },
  args: { title: "Exclusive\nEvents" },
  // where each screen puts it (events.js, leaders.js), on its header picture
  render: ({ title }, { parameters: { head } }) => html`
    <img class="f" style=${`--x:0;--y:0;--w:${head.w};--h:${head.h}`} src=${head.pic} alt="" />
    <${HeadTitle} lines=${title.split("\n")} at=${head.at} lh=${head.lh} />`,
};

export const Events = { parameters: { head: { pic: "assets/events/header.webp", w: 1074, h: 507, at: [53, 222, 423], lh: 1.03 } } };
export const Leaderboard = {
  args: { title: "Weekly\nTournament" },
  parameters: { head: { pic: "assets/leaders/header.webp", w: 1080, h: 434, at: [52, 222, 490], lh: 0.99 }, stage: { w: 1074, h: 434 } },
};
