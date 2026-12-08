import { html } from "../../../app/vendor/htm-preact.js";
import { AllQuestions } from "../../../app/src/screens/help-ui.js";
import { docs } from "../figma.js";
import { HP, nav } from "./hp.js";

export default {
  title: "Help/All questions page",
  parameters: {
    ...docs("All questions: Back, Help/Search bar, All Questions and every question, with the chat button over the list; back and " +
      "the search box stay put and the list scrolls under them (Help/All questions page; \"All questions\" and \"All questions - full length\" are instances of it). Typing keeps the questions with every " +
      "word and the heading counts them; nothing found shows Help/No results (the frames \"All questions - search\" and \"- nothing found\").",
      ["Help/All questions page", "Help/Search bar", "Help/Question card", "Help/No results", "Help/Chat widget"]),
    ...HP, frame: "screen", ratio: 2337 / 1080,
  },
};

export const All = { name: "All questions", render: () => html`<${AllQuestions} nav=${nav} />` };
