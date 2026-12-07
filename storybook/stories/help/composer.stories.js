import { html } from "../../../app/vendor/htm-preact.js";
import { Composer } from "../../../app/src/screens/help-ui.js";
import { docs } from "../figma.js";
import { HP } from "./hp.js";

export default {
  title: "Help/Composer",
  parameters: {
    ...docs("Where you type, on blue/50: the box (a 3 px blue/550 line, Jakarta Medium 48, Ask Besty anything… until there are words, up to four " +
      "lines and 500 characters) and send (137 across, blue/550, the arrow: the app's, the design left it empty). Send is pale and does " +
      "nothing while the box is empty or only spaces; Enter sends, Shift+Enter starts a new line.", "Help/Composer"),
    ...HP,
  },
  argTypes: { state: { name: "State", control: "inline-radio", options: ["Empty", "Typed"] }, value: { name: "Text", control: "text" } },
  args: { state: "Empty", value: "Yes, but my coins are still missing" },
  render: ({ state, value }) => html`<${Composer} value=${state === "Typed" ? value : ""} />`,
};

export const Empty = { name: "State=Empty" };
export const Typed = { name: "State=Typed", args: { state: "Typed" } };
