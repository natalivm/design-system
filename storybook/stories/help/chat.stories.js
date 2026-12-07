import { html } from "../../../app/vendor/htm-preact.js";
import { Chat } from "../../../app/src/screens/help-ui.js";
import { help } from "../../../app/src/core/help.js";
import { docs } from "../figma.js";
import { HP, nav } from "./hp.js";

export default {
  title: "Help/Chat",
  parameters: {
    ...docs("The chat with Besty, from instances: Help/Chat head, TODAY, the turns (Help/Bubble), the dots (Help/Typing) and the box " +
      "(Help/Composer). Besty answers from the questions, walks the designed path for coins that did not arrive, and hands the rest to " +
      "the support team with the User ID (core/help.js).", ["Help/Chat head", "Help/Bubble", "Help/Typing", "Help/Composer"]),
    ...HP, frame: "screen", ratio: 2337 / 1080,
  },
  argTypes: {
    convo: { name: "Conversation", control: "inline-radio", options: ["New", "As designed"] },
    typing: { name: "Typing", control: "boolean" },
  },
  args: { convo: "New", typing: false },
  render: ({ convo, typing }) => {
    if (convo === "New") help.reset(); else help.sample();
    if (typing) help.showTyping();
    return html`<${Chat} nav=${{ ...nav, path: "/profile/chat" }} />`;
  },
};

export const New = { name: "Hello" };
export const Designed = { name: "Coins missing (as designed)", args: { convo: "As designed" } };
export const Typing = { name: "Besty typing", args: { convo: "As designed", typing: true } };
