import { html } from "../../../app/vendor/htm-preact.js";
import { Banner } from "../../../app/src/screens/home-cards.js";
import { docs } from "../figma.js";

export default {
  title: "Home/Event banner",
  parameters: docs(
    "The Treasure Trove's banner: the forest, the event's title with the time left (Trove/Title: Timer and Time, a live countdown), the " +
      "mystery box on its shadow (it hops now and then), Get more emeralds and the event's emerald bar (Bar: Trove/Emerald bar). It " +
      "opens the Treasure Trove. Once the event has ended, its reward collected, and the next one is not ready yet (Figma Trove 15): " +
      "Event Ended under the title (Ended: Trove/Qualification), the title's timer off and no bar; it opens Previous rewards then.",
    ["Home/Event banner", "Trove/Qualification"],
  ),
  argTypes: {
    ended: { name: "Ended", control: "boolean" },
    bar: { name: "Bar", control: "boolean" },
    timer: { name: "Timer (Trove/Title)", control: "boolean" },
  },
  args: { ended: false, bar: true, timer: true },
  render: (a) => html`<${Banner} onOpen=${() => {}} ...${a} />`,
};

export const Default = {};
export const Ended = { name: "Event ended", args: { ended: true, bar: false, timer: false } };
