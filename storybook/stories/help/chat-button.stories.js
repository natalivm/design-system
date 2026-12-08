import { html } from "../../../app/vendor/htm-preact.js";
import { ChatButton } from "../../../app/src/screens/help-ui.js";
import { docs } from "../figma.js";
import { HP } from "./hp.js";

export default {
  title: "Help/Chat button",
  parameters: {
    ...docs("The green button (green/300, 116 tall, its words and bubble navy/350: 5.7:1 on the green, where white was 2.1:1): Big is Chat now in the hero (781 wide, Bold 52); Small hugs its words (Bold 48): " +
      "Ask Besty when a search finds nothing, Chat with Besty after NO, and See all questions (no icon) on an answer that is not there " +
      "any more. The chat bubble after the words is its Icon.", "Help/Chat button"),
    ...HP,
  },
  argTypes: {
    size: { name: "Size", control: "inline-radio", options: ["Big", "Small"] },
    text: { name: "Text", control: "text" },
    icon: { name: "Icon", control: "boolean" },
  },
  args: { size: "Big", text: "Chat now", icon: true },
  render: (a) => html`<div style="display:flex;justify-content:center;padding-top:calc(40 * var(--u))"><${ChatButton} ...${a} /></div>`,
};

export const Big = { name: "Size=Big" };
export const Small = { name: "Size=Small", args: { size: "Small", text: "Ask Besty" } };
export const NoIcon = { name: "See all questions (no icon)", args: { size: "Small", text: "See all questions", icon: false } };
