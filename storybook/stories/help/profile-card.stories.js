import { html } from "../../../app/vendor/htm-preact.js";
import { ProfileCard } from "../../../app/src/screens/help-ui.js";
import { docs } from "../figma.js";
import { HP } from "./hp.js";

export default {
  title: "Help/Profile card",
  parameters: {
    ...docs("A card of the Profile, 982 wide, blue/50 with the design's soft shadow: Ask (the green/400 tile with the chat, Need a hand? Ask Besty, which opens the Help home) " +
      "and Learn (the yellow/200 tile with the rocket, which opens the answer on earning more). Title Jakarta Medium 48, Subtitle " +
      "Medium 42 grey/500.", "Help/Profile card"),
    ...HP,
  },
  argTypes: {
    kind: { name: "Kind", control: "inline-radio", options: ["Ask", "Learn"] },
    title: { name: "Title", control: "text" },
    sub: { name: "Subtitle", control: "text" },
    show: { name: "Show subtitle", control: "boolean" },
  },
  args: { kind: "Ask", title: "Need a hand? Ask Besty", sub: "Instant answers, 24/7", show: true },
  render: ({ kind, title, sub, show }) => html`<div class="hp-pbody"><${ProfileCard} kind=${kind} title=${title} sub=${show ? sub : ""} /></div>`,
};

export const Ask = { name: "Kind=Ask" };
export const Learn = { name: "Kind=Learn", args: { kind: "Learn", title: "Learn how to maximize your earnings?", show: false } };
