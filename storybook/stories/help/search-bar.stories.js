import { html } from "../../../app/vendor/htm-preact.js";
import { SearchBar } from "../../../app/src/screens/help-ui.js";
import { docs } from "../figma.js";
import { HP } from "./hp.js";

export default {
  title: "Help/Search bar",
  parameters: {
    ...docs("The search on All questions: 1005 x 119, a 3 px blue/550 line, the magnifier and Search questions... (Jakarta Medium 48). " +
      "With words in it, the clear button at its end empties it. The list under it keeps the questions that have every word typed " +
      "(capitals, accents and apostrophes do not count: \"isnt\" finds \"isn't\").", "Help/Search bar"),
    ...HP,
  },
  argTypes: { state: { name: "State", control: "inline-radio", options: ["Empty", "Typed"] }, value: { name: "Text", control: "text" } },
  args: { state: "Empty", value: "amazon" },
  render: ({ state, value }) => html`<${SearchBar} value=${state === "Typed" ? value : ""} />`,
};

export const Empty = { name: "State=Empty" };
export const Typed = { name: "State=Typed", args: { state: "Typed" } };
