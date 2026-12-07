import { html } from "../../../app/vendor/htm-preact.js";
import { Row } from "../../../app/src/screens/leaders.js";
import { docs } from "../figma.js";

const KIND = { Gold: "gold", Silver: "silver", Bronze: "bronze", Plain: "plain", You: "you" };

export default {
  title: "Leaderboard/Row",
  parameters: {
    ...docs(
      "A player in the week's ranking. Gold, Silver and Bronze are the top three, each with its crown (its place is on the picture, so " +
        "Rank is not drawn); Plain is everyone else, the rank on a star; You is your own row, a little bigger, green, the rank on the blue " +
        "badge, which grows with a long rank (30 each side of it). On the screen your row is also pinned over the tabs while it is out of sight. Medal off: the Treasure Trove's winners, the " +
        "prize as the Score.",
      "Leaderboard/Row",
    ),
    screen: "ld fig",
    stage: { w: 1052, h: 226 },
  },
  argTypes: {
    kind: { name: "Kind", control: "inline-radio", options: Object.keys(KIND) },
    rank: { name: "Rank", control: "text" },
    name: { name: "Name", control: "text" },
    score: { name: "Score", control: "text" },
    medal: { name: "Medal", control: "boolean" },
  },
  args: { kind: "Plain", rank: "4", name: "Isabelle M", score: "9,999", medal: true },
  render: ({ kind, ...a }) => html`<ol class="sb-list" style=${KIND[kind] === "you" ? "width:100%;height:100%" : ""}><${Row} kind=${KIND[kind]} ...${a} /></ol>`,
};

export const Gold = { args: { kind: "Gold", rank: "1" } };
export const Silver = { args: { kind: "Silver", rank: "2" } };
export const Bronze = { args: { kind: "Bronze", rank: "3" } };
export const Plain = {};
export const You = { args: { kind: "You", rank: "20", name: "YOU" } };
export const YouLongRank = { name: "You (a long rank)", args: { kind: "You", rank: "1890", name: "YOU", score: "$0.56", medal: false } };
export const Winner = { name: "Winner (Medal off)", args: { kind: "Gold", rank: "1", score: "$100.00", medal: false } };
