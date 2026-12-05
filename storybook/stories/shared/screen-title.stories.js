import { html } from "../../../app/vendor/htm-preact.js";
import { HeadTitle } from "../../../app/src/ui/screen-head.js";
import { docs } from "../figma.js";

export default {
  title: "Shared/Screen title",
  parameters: {
    ...docs(
      "The big title on the header picture of Events, the Leaderboard, Tasks (Bonus Play) and the Money Safe. Real text, not a " +
        "picture: Baloo 72, white, with Figma's 5 px black stroke outside the letters and a hard navy shadow 4 px down, both in CSS. " +
        "The line break is where the app breaks it. Shown on the header picture of each, where its screen puts it.",
      "Screen title",
    ),
    screen: "ev fig",
    stage: { w: 1074, h: 553 },
  },
  argTypes: { title: { name: "Title", control: "text", description: "One line per line of the title" } },
  args: { title: "Exclusive\nEvents" },
  // where each screen puts it (events.js, leaders.js, tasks.js), on its header picture (the Money Safe's safe is a picture of its own)
  render: ({ title }, { parameters: { head } }) => html`
    <img class="f" style=${`--x:0;--y:0;--w:${head.w};--h:${head.h}`} src=${head.pic} alt="" />
    ${head.over && html`<img class="f" style=${head.over.at} src=${head.over.pic} alt="" />`}
    <${HeadTitle} lines=${title.split("\n")} at=${head.at} />`,
};

export const Events = { parameters: { head: { pic: "assets/events/header.webp", w: 1074, h: 507, at: [53, 288, 309] } } };
export const Leaderboard = {
  args: { title: "Weekly\nTournament" },
  parameters: { head: { pic: "assets/leaders/header.webp", w: 1080, h: 434, at: [52, 222, 402] }, stage: { w: 1074, h: 434 } },
};
export const BonusPlay = {
  name: "Bonus Play",
  args: { title: "Bonus Play" },
  parameters: { head: { pic: "assets/tasks/header-tasks.webp", w: 1080, h: 529, at: [72, 287, 490] }, stage: { w: 1080, h: 529 } },
};
export const MoneySafe = {
  name: "Money Safe",
  args: { title: "Money Safe" },
  parameters: {
    head: {
      pic: "assets/tasks/header-safe.webp", w: 1080, h: 551, at: [52, 291, 490],
      over: { pic: "assets/tasks/safe.webp", at: "--x:612;--y:129;--w:309;--h:344" },
    },
    stage: { w: 1080, h: 551 },
  },
};
