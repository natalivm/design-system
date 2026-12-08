import { html } from "../../../app/vendor/htm-preact.js";
import { HelpHome } from "../../../app/src/screens/help-ui.js";
import { docs } from "../figma.js";
import { HP, nav } from "./hp.js";

export default {
  title: "Help/Home page",
  parameters: {
    ...docs("The Help home: Help/Hero, Popular questions, the six (Help/Question card) and See all questions (Help/Home page: \"Help " +
      "home\" at the phone's height and \"Help home - full length\" are instances of it). The hero stays put and the rest scrolls under " +
      "it (\"Help home - scrolled\"), so Chat now is always in sight and there is no chat button here.", ["Help/Home page", "Help/Hero", "Help/Question card", "Help/More link"]),
    ...HP, frame: "screen", ratio: 2337 / 1080,
  },
};

export const Home = { name: "Help home", render: () => html`<${HelpHome} nav=${nav} />` };
