import { html } from "../../../app/vendor/htm-preact.js";
import { TrovePopup } from "../../../app/src/screens/trove-popups.js";
import { docs } from "../figma.js";

const LAYOUT = { Progress: "progress", Missed: "missed", Notify: "notify", Won: "won" };
const ART = { Barrel: "barrel", "Full barrel": "full", Fox: "fox", None: "none" };
const LEAVE = "Join early in the next event so you have more chances to get your prize";

export default {
  title: "Trove/Popup",
  parameters: {
    ...docs(
      "The Treasure Trove's popups, over the dim. Progress: Get More! on the Home before 2000 emeralds (the bar and the barrel), You’re " +
        "in! on the page at 2000 (Passed and the full barrel, no bar), Keep Going! on the Home after it (the bar, the X, the forest alone); " +
        "Keep Playing opens the page. Won: You won! when the event ends, all solid: the title on the card's top in green, down to its hill, " +
        "Trove/Prize (the pot in its sparks, the prize on its plaque), then what the player collected, their share and what all players " +
        "collected on three tiles (Trove/Stat, exposed on the popup: Collected, Share, Total, each its Value); Claim! flies the prize to Cash out. Missed: Oh no! when it ends short of 2000, with Okay!; " +
        "Notify: the same with notifications off and Notify me!; both have the title in a speech bubble. Count is its emerald bar's, Art and the " +
        "Button's Label and Tone are its nested instances', and so is Prize (Trove/Prize's). Drawn from its card's top (Figma y 687).",
      "Trove/Popup",
    ),
    screen: "tp",
    stage: { w: 1074, h: 1406, dim: true },   // the card
  },
  argTypes: {
    layout: { name: "Layout", control: "inline-radio", options: Object.keys(LAYOUT) },
    title: { name: "Title", control: "text" },
    text: { name: "Text", control: "text" },
    bar: { name: "Bar", control: "boolean" },
    count: { name: "Count (Emerald bar)", control: "text" },
    passed: { name: "Passed", control: "boolean" },
    close: { name: "Close", control: "boolean" },
    art: { name: "Art", control: "inline-radio", options: Object.keys(ART) },
    button: { name: "Label (Button)", control: "text" },
    tone: { name: "Tone (Button)", control: "inline-radio", options: ["Claim", "Go"] },
    prize: { name: "Prize (Trove/Prize)", control: "text" },
    collected: { name: "Value (Collected)", control: "text" },
    share: { name: "Value (Share)", control: "text" },
    total: { name: "Value (Total)", control: "text" },
  },
  args: { layout: "Progress", title: "Get More!", text: "Only 750 left to collect", bar: true, count: "1250 /  2000", passed: false, close: false, art: "Barrel",
    button: "Keep Playing", tone: "Claim", prize: "$0.56", collected: "3,080", share: "0.0140%", total: "22,000,000" },
  render: ({ layout, art, tone, count, ...a }) => {
    const m = /^(\d+)\s*\/\s*(\d+)$/.exec(count.trim());
    return html`<div class="f" style="--x:0;--y:0;--w:1074;--h:1406">
      <${TrovePopup} layout=${LAYOUT[layout]} art=${ART[art]} tone=${tone.toLowerCase()} count=${count} done=${m ? m[1] / m[2] : 1} ...${a} />
    </div>`;
  },
};

export const GetMore = { name: "Get More!" };
export const YoureIn = { name: "You’re in!", args: { title: "You’re in!", text: "Hurray! You collected enough emeralds to qualify for the event", bar: false, passed: true, art: "Full barrel" } };
export const KeepGoing = { name: "Keep Going!", args: { title: "Keep Going!", text: "The more emeralds you get, the bigger your share!", count: "2750", close: true, art: "None" } };
export const YouWon = { name: "You won!", args: { layout: "Won", button: "Claim!" } };
export const OhNo = { name: "Oh no!", args: { layout: "Missed", text: LEAVE, button: "Okay!", tone: "Go" } };
export const OhNoNotify = { name: "Oh no! (notifications off)", args: { layout: "Notify", text: LEAVE, button: "Notify me!" } };
