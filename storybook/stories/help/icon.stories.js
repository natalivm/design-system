import { html } from "../../../app/vendor/htm-preact.js";
import { HelpIcon } from "../../../app/src/screens/help-ui.js";
import { docs } from "../figma.js";
import { HP } from "./hp.js";

const NAMES = ["Chat", "Rocket", "Search", "Bubble", "Arrow", "Chevron", "Tick", "Send"];

export default {
  title: "Help/Icon",
  parameters: {
    ...docs("The Help's icons, one component each: Chat (Tone Navy on the green buttons, Chat now and the chat button; White on the Ask card), Rocket (the Learn card), Search, Bubble " +
      "(the hero's question bubble), Arrow (Back; Tone Navy on the discs, White in the chat's head), Chevron (the cards and rows; Tone " +
      "Light, and Dark on the Profile's rows), Tick (a Check step) and Send. Each takes the colour of the place it is in, so a white " +
      "one shows on blue here.", NAMES.map((n) => "Help/Icon/" + n)),
    ...HP, stage: { w: 200, h: 200 },
  },
  argTypes: { name: { name: "Icon", control: "select", options: NAMES } },
  args: { name: "Chat" },
  render: ({ name }) => html`<div style="display:grid;place-items:center;width:100%;height:100%;background:var(--p-blue-550);color:var(--p-white)">
    <span class="sb-icon" style="display:grid;place-items:center;width:calc(110 * var(--u));height:calc(110 * var(--u))"><${HelpIcon} name=${name.toLowerCase()} /></span>
    <style>.sb-icon > * { width: 100%; height: 100%; fill: currentColor; } .sb-icon > svg path[d^="M1.77"], .sb-icon > svg path[d^="M14.85"], .sb-icon > svg path[d^="M4 12"] { fill: none; stroke: currentColor; stroke-width: 3; }</style>
  </div>`,
};

export const Chat = { name: "Chat" };
export const Arrow = { name: "Arrow", args: { name: "Arrow" } };
export const Chevron = { name: "Chevron", args: { name: "Chevron" } };
