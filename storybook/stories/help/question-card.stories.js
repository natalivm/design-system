import { html } from "../../../app/vendor/htm-preact.js";
import { QuestionCard } from "../../../app/src/screens/help-ui.js";
import { docs } from "../figma.js";
import { HP, ICONS } from "./hp.js";

export default {
  title: "Help/Question card",
  parameters: {
    ...docs("A question in a list (the Help home's Popular questions, All questions): a light blue (blue/50) card 1000 wide with the design's soft shadow, at least 170 tall, the " +
      "question's picture on its blue/100 tile, the words (Jakarta Medium 42, two lines at most on All questions) and the chevron. The " +
      "lists put them 30 apart; the card opens the question's answer.", "Help/Question card"),
    ...HP,
  },
  argTypes: {
    icon: { name: "Icon", control: "select", options: ICONS },
    text: { name: "Question", control: "text" },
  },
  args: { icon: "coins", text: "Lots of coins, small payout?" },
  render: ({ icon, text }) => html`<ul class="hp-list" style="margin:0"><${QuestionCard} icon=${icon} text=${text} /></ul>`,
};

export const Popular = { name: "Popular (one line)" };
export const TwoLines = { name: "All questions (two lines)", args: { icon: "phone", text: "Can I move my account to a new phone?" } };
