import { html } from "../../../app/vendor/htm-preact.js";
import { Banner } from "../../../app/src/screens/home-cards.js";
import { docs } from "../figma.js";

export default {
  title: "Home/Event banner",
  parameters: docs(
    "The Treasure Trove's banner: the forest, the title, the time left (Timer, a live countdown), the mystery box on its shadow (it " +
      "hops now and then), Get more emeralds and the event's emerald bar (Shared/Emerald bar). With Tap on, the Tap bubble " +
      "(Home/Tap bubble) is over the box: the player has not opened the Treasure Trove for a day. It opens the Treasure Trove.",
    "Home/Event banner",
  ),
  argTypes: { tap: { name: "Tap", control: "boolean", description: "The Tap bubble over the box" } },
  args: { tap: true },
  render: ({ tap }) => html`<${Banner} tap=${tap} onOpen=${() => {}} />`,
};

export const Default = { name: "Tap (not opened for a day)" };
export const Opened = { name: "Opened today", args: { tap: false } };
