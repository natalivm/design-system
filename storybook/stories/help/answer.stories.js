import { html } from "../../../app/vendor/htm-preact.js";
import { Answer } from "../../../app/src/screens/help-ui.js";
import { QUESTIONS } from "../../../app/src/core/help.js";
import { docs } from "../figma.js";
import { HP, nav } from "./hp.js";

export default {
  title: "Help/Answer",
  parameters: {
    ...docs("An answer page, from instances: Help/Answer head, staying put, and under it, scrolling, the lists (Help/Step), the notes " +
      "(Help/Note) and Help/Feedback, with the chat button over it. One page draws every answer: core/help.js has what each says.",
      ["Help/Answer head", "Help/Step", "Help/Note", "Help/Feedback"]),
    ...HP, frame: "screen", ratio: 2337 / 1080,
  },
  argTypes: { id: { name: "Question", control: "select", options: QUESTIONS.map((x) => x.id) } },
  args: { id: "coins" },
  render: ({ id }) => html`<${Answer} key=${id} nav=${nav} params=${{ id }} />`,
};

export const Coins = { name: "Lots of coins, small payout?" };
export const Phone = { name: "Can I move my account to a new phone? (draft words)", args: { id: "phone" } };
export const Referral = { name: "Missing my referral's earnings (draft words)", args: { id: "referral" } };
