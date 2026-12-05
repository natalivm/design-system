import { html } from "../../../app/vendor/htm-preact.js";
import { TabBar } from "../../../app/src/ui/tab-bar.js";
import { docs } from "../figma.js";

// the bar moves between screens in the app; here a tab does nothing (Profile still says it is coming next)
const nav = { go() {}, back() {}, replace() {} };

export default {
  title: "Shared/Tab bar",
  parameters: docs(
    "The tabs at the bottom of the Home, Events and the Leaderboard. One bar for the three, the same size everywhere; the tab of the " +
      "screen you are on is blue and bold, the others grey. The icons are masks drawn in the tab's colour.",
    "Tab bar",
  ),
  argTypes: {
    on: { name: "Current", control: "inline-radio", options: ["home", "events", "leaders"], labels: { home: "Home", events: "Events", leaders: "Leaderboard" } },
  },
  args: { on: "home" },
  render: ({ on }) => html`<${TabBar} nav=${nav} on=${on} />`,
};

export const Home = {};
export const Events = { args: { on: "events" } };
export const Leaderboard = { args: { on: "leaders" } };
