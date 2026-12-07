import { html } from "../../../app/vendor/htm-preact.js";
import { Header } from "../../../app/src/screens/trove.js";
import { docs } from "../figma.js";

const FOOT = { Bar: "Bar", Share: "Share", Result: "Result", None: null };

export default {
  title: "Trove/Header",
  parameters: {
    ...docs(
      "The top of the $4,000 Treasure Trove, over everything: the forest (the Home event banner's) with the fox and his sack (Picture), " +
        "the event's title with its countdown (Title: Trove/Title, the banner's own), Event Ended under it on Previous rewards (Ended: " +
        "Trove/Qualification), the green hills with their leaves, and at their foot Trove/Info (Foot): before 2000 emeralds Qualifying " +
        "Emeralds and the emerald bar, after it Grow your share and the share, and on Previous rewards the player's share and prize. " +
        "It stays still while the page scrolls under it; the popups show it on their card's top with what they need of it. In the app " +
        "the time counts down (core/clock.js) and the emerald sparkles.",
      ["Trove/Header", "Trove/Info"],
    ),
    screen: "tt fig",
    stage: { w: 1080, h: 646 },
  },
  argTypes: {
    title: { name: "Title", control: "boolean" },
    picture: { name: "Picture", control: "boolean" },
    ended: { name: "Ended", control: "boolean" },
    foot: { name: "Foot (Show, Trove/Info)", control: "inline-radio", options: Object.keys(FOOT) },
    timer: { name: "Timer (Trove/Title)", control: "boolean" },
    count: { name: "Count (Emerald bar)", control: "text", if: { arg: "foot", eq: "Bar" } },
    cents: { name: "Cents (Trove/Info)", control: "text", if: { arg: "foot", eq: "Share" } },
    more: { name: "More (Trove/Info)", control: "text", if: { arg: "foot", eq: "Share" } },
    part: { name: "Part (Trove/Info)", control: "text", if: { arg: "foot", eq: "Result" } },
    prize: { name: "Prize (Trove/Info)", control: "text", if: { arg: "foot", eq: "Result" } },
  },
  args: { title: true, picture: true, ended: false, foot: "Bar", timer: true, count: "0 /  2000", cents: "$0.02", more: "76338", part: "0.014%", prize: "$0.56" },
  render: ({ foot, count, ...a }) => {
    const m = /^(\d+)\s*\/\s*(\d+)$/.exec(String(count ?? "").trim());
    return html`<${Header} foot=${FOOT[foot]} count=${count} done=${m ? m[1] / m[2] : 1} ...${a} />`;
  },
};

export const Qualifying = { name: "Qualifying (Bar)" };
export const Qualified = { name: "Qualified (Share)", args: { foot: "Share" } };
export const PreviousRewards = { name: "Previous rewards (Ended, Result)", args: { timer: false, ended: true, foot: "Result" } };
export const OnAPopup = { name: "On a popup (no foot)", args: { foot: "None" } };
