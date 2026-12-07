import { html } from "../../../app/vendor/htm-preact.js";
import { NoResults } from "../../../app/src/screens/help-ui.js";
import { docs } from "../figma.js";
import { HP } from "./hp.js";

export default {
  title: "Help/No results",
  parameters: {
    ...docs("All questions when the search finds nothing: the puzzled fox, what was looked for, and Ask Besty, which opens the chat with " +
      "the words already in its box. Also an answer an old link points to that is not there any more (See all questions). Not in the " +
      "designer's file: it fills the flow's gaps.", "Help/No results"),
    ...HP,
  },
  argTypes: { title: { name: "Title", control: "text" }, sub: { name: "Subtitle", control: "text" } },
  args: { title: "No questions match “withdraw bitcoin”", sub: "Besty can still help you with it." },
  render: (a) => html`<${NoResults} ...${a} />`,
};

export const Default = { name: "No results" };
export const Gone = { name: "An answer not there any more", render: () => html`<${NoResults} title="This question isn't here any more" sub="Have a look at all the questions, or ask Besty." action="See all questions" icon=${false} />` };
