import { html } from "../../../app/vendor/htm-preact.js";
import { TroveInfo } from "../../../app/src/screens/trove.js";
import { docs } from "../figma.js";

export default {
  title: "Trove/Info",
  parameters: {
    ...docs(
      "The foot of the Treasure Trove's header (Trove/Header), on the green hill. Bar: before the player has 2000 emeralds, Qualifying " +
        "Emeralds and the event's emerald bar (Trove/Emerald bar). Share: once qualified, Grow your share and the player's share in " +
        "dollars, its cents big and five decimals after them small, so a few emeralds more or less can be seen (it counts as they come " +
        "in, and down when others have collected meanwhile). Result: on Previous rewards, the player's part of everything collected and " +
        "their prize.",
      "Trove/Info",
    ),
    screen: "tt fig",
    stage: { w: 1080, h: 170 },
  },
  argTypes: {
    show: { name: "Show", control: "inline-radio", options: ["Bar", "Share", "Result"] },
    count: { name: "Count (Emerald bar)", control: "text", if: { arg: "show", eq: "Bar" } },
    cents: { name: "Cents", control: "text", if: { arg: "show", eq: "Share" } },
    more: { name: "More", control: "text", if: { arg: "show", eq: "Share" } },
    part: { name: "Part", control: "text", if: { arg: "show", eq: "Result" } },
    prize: { name: "Prize", control: "text", if: { arg: "show", eq: "Result" } },
  },
  args: { show: "Bar", count: "1250 /  2000", cents: "$0.02", more: "76338", part: "0.014%", prize: "$0.56" },
  render: ({ count, ...a }) => {
    const m = /^(\d+)\s*\/\s*(\d+)$/.exec(String(count ?? "").trim());
    return html`<${TroveInfo} x=${0} y=${0} count=${count} done=${m ? m[1] / m[2] : 1} ...${a} />`;
  },
};

export const Bar = {};
export const Share = { args: { show: "Share" } };
export const Result = { args: { show: "Result" } };
