import { html } from "../../../app/vendor/htm-preact.js";
import { Composer } from "../../../app/src/screens/help-ui.js";
import { docs } from "../figma.js";
import { HP } from "./hp.js";

export default {
  title: "Help/Composer",
  parameters: {
    ...docs("Where you type, on blue/50: the box (a 3 px blue/550 line, Jakarta Medium 48, Ask Besty anything… until there are words, up to four " +
      "lines and 500 characters) and send (137 across, blue/550, the arrow: the app's, the design left it empty). Send is pale and does " +
      "nothing while the box is empty or only spaces; Enter sends, Shift+Enter starts a new line. Under them the Home bar: the room " +
      "the phone's home bar needs (75, as the tab bar keeps it), so send is not where a swipe up closes the app; off while the keyboard " +
      "is up, which covers the bar.", "Help/Composer"),
    ...HP,
  },
  argTypes: {
    state: { name: "State", control: "inline-radio", options: ["Empty", "Typed"] },
    value: { name: "Text", control: "text" },
    bar: { name: "Home bar", control: "boolean", description: "The room under the box for the phone's home bar; off with the keyboard up" },
  },
  args: { state: "Empty", value: "Yes, but my coins are still missing", bar: true },
  render: ({ state, value, bar }) => html`<${Composer} value=${state === "Typed" ? value : ""} bar=${bar} />`,
};

export const Empty = { name: "State=Empty" };
export const Typed = { name: "State=Typed", args: { state: "Typed" } };
