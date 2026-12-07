import { html } from "../../../app/vendor/htm-preact.js";
import { Bubble } from "../../../app/src/screens/help-ui.js";
import { docs } from "../figma.js";
import { HP } from "./hp.js";

export default {
  title: "Help/Bubble",
  parameters: {
    ...docs("One turn of the chat: the messages one side sent in a row, in one bubble (40 round, Jakarta Medium 42). Besty's is blue/50, " +
      "with its picture (131) before it, 616 wide at most; yours is blue/125, on the right. A question Besty found is a small card in " +
      "its bubble that opens the answer (the bubble ends there: what Besty says next is a new one), See all questions a link after " +
      "\"not sure\"; a message of yours sent with no connection says Not sent, and a tap sends it again.", "Help/Bubble"),
    ...HP,
  },
  argTypes: {
    from: { name: "From", control: "inline-radio", options: ["Besty", "You"] },
    text: { name: "Text", control: "text" },
    link: { name: "Question card", control: "boolean" },
    failed: { name: "Not sent", control: "boolean" },
    all: { name: "All questions link", control: "boolean" },
  },
  args: { from: "Besty", text: "Oh no! Let's look into that. Could you tell me which game you were playing?", link: false, failed: false, all: false },
  render: ({ from, text, link, failed, all }) => html`<div class="hp-log"><${Bubble} from=${from.toLowerCase()} lines=${[{ text, link: link ? "amazon" : all ? "all" : undefined, failed }]} /></div>`,
};

export const Besty = { name: "From=Besty" };
export const You = { name: "From=You", args: { from: "You", text: "Hi! I haven't received my coins after playing a game." } };
export const Found = { name: "A question Besty found", args: { text: "Here's what I found:", link: true } };
export const Unsure = { name: "Not sure (All questions link)", args: { text: "Hmm, I'm not sure I got that. Could you say it another way? You can also look through all the questions.", all: true } };
export const NotSent = { name: "Not sent", args: { from: "You", text: "where are my coins", failed: true } };
