import { html } from "../../../app/vendor/htm-preact.js";
import { HelpHero } from "../../../app/src/screens/help-ui.js";
import { docs } from "../figma.js";
import { HP } from "./hp.js";

export default {
  title: "Help/Hero",
  parameters: {
    ...docs("The top of the Help home: the blue picture, with a shade darker under the words (clear on the fox's side, navy/350 at 40 % under the words) so they read on it, the thinking fox with its question bubble, Got a question? ASK BESTY! (Baloo " +
      "48 and 100), what Besty helps with, the Available 24/7 pill and Chat now, which opens the chat. Offline the pill's dot is grey " +
      "and it says so.", "Help/Hero"),
    ...HP,
  },
  argTypes: { status: { name: "Status", control: "text" }, offline: { name: "Offline", control: "boolean" } },
  args: { status: "Available 24/7", offline: false },
  render: ({ status, offline }) => html`<${HelpHero} online=${!offline} status=${status} />`,
};

export const Default = { name: "Available 24/7" };
export const Offline = { name: "Offline", args: { status: "You're offline", offline: true } };
