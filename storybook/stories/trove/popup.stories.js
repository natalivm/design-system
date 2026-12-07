import { html } from "../../../app/vendor/htm-preact.js";
import { TrovePopup } from "../../../app/src/screens/trove-popups.js";
import { docs } from "../figma.js";

const LAYOUT = { Intro: "intro", More: "more", In: "in", Going: "going", Missed: "missed", Won: "won" };

export default {
  title: "Trove/Popup",
  parameters: {
    ...docs(
      "The Treasure Trove's popups, over the dim, each with the event's top on its card (Trove/Header, with what it needs of it) and " +
        "its button. Intro: coming into the game, on the Home: the fox with his sack, the title and its timer, the emerald bar at 0, the " +
        "box (it hops) and Start collecting Emeralds; Go to Event (a video) opens the page, a tap beside it leaves the player on the " +
        "Home. More (Get More!): on the Home before 2000, the forest with the pile of emeralds (they sparkle), the bar, how many are left " +
        "(Text); Keep Playing opens the page. In (You’re in!): on the page at 2000, Qualification Passed; Keep Playing is a video. Going " +
        "(Keep Going!): on the Home after 2000, Grow your share with the share at the header's foot, and the share block. Missed (Oh, " +
        "no!): the event ended short of 2000, the sad fox, Qualification Missed, Okay!; with notifications off (Bell) Notify me! with " +
        "the bell on it, ringing. Won (You won!): the title on the card's top in green, Trove/Prize, the share block, Claim! (the prize " +
        "flies to Cash out). Count is its emerald bar's, All, Mine and Share its share block's, Prize Trove/Prize's. Drawn from its " +
        "card's top (Figma y 687).",
      "Trove/Popup",
    ),
    screen: "tp",
    stage: { w: 1074, h: 1406, dim: true },   // the card
  },
  argTypes: {
    layout: { name: "Layout", control: "inline-radio", options: Object.keys(LAYOUT) },
    text: { name: "Text", control: "text", if: { arg: "layout", eq: "More" } },
    bell: { name: "Bell", control: "boolean", if: { arg: "layout", eq: "Missed" } },
    count: { name: "Count (Emerald bar)", control: "text" },
    cents: { name: "Cents (Trove/Info)", control: "text", if: { arg: "layout", eq: "Going" } },
    more: { name: "More (Trove/Info)", control: "text", if: { arg: "layout", eq: "Going" } },
    all: { name: "All (Trove/Share block)", control: "text" },
    mine: { name: "Mine (Trove/Share block)", control: "text" },
    share: { name: "Share (Trove/Share block)", control: "text" },
    prize: { name: "Prize (Trove/Prize)", control: "text", if: { arg: "layout", eq: "Won" } },
  },
  args: { layout: "More", text: "You only 750 emeralds to qualify", bell: false, count: "1250 /  2000", cents: "$0.02", more: "76338",
    all: "22,000,000", mine: "3,080", share: "0.014%", prize: "$0.56" },
  render: ({ layout, count, ...a }) => {
    const m = /^(\d+)\s*\/\s*(\d+)$/.exec(String(count ?? "").trim());
    return html`<div class="f" style="--x:0;--y:0;--w:1074;--h:1406">
      <${TrovePopup} layout=${LAYOUT[layout]} count=${count} done=${m ? m[1] / m[2] : 1} left=${m ? m[2] - m[1] : 0} ...${a} />
    </div>`;
  },
};

export const Intro = { args: { layout: "Intro", count: "0 /  2000" } };
export const GetMore = { name: "Get More!" };
export const YoureIn = { name: "You’re in!", args: { layout: "In" } };
export const KeepGoing = { name: "Keep Going!", args: { layout: "Going" } };
export const OhNo = { name: "Oh, no!", args: { layout: "Missed" } };
export const NotifyMe = { name: "Oh, no! (Notify me!)", args: { layout: "Missed", bell: true } };
export const YouWon = { name: "You won!", args: { layout: "Won" } };
