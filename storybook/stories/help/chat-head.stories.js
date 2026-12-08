import { html } from "../../../app/vendor/htm-preact.js";
import { ChatHead } from "../../../app/src/screens/help-ui.js";
import { docs } from "../figma.js";
import { HP } from "./hp.js";

export default {
  title: "Help/Chat head",
  parameters: {
    ...docs("The top of the chat: 258 tall, blue/650 to blue/750 (deep enough for the blue/100 status, 5:1 and more); Back (the app's addition: the design had none), Besty's picture with " +
      "its white ring, Besty (Jakarta Bold 60) and the status: a green/200 dot and Online · replies instantly, or a grey one and " +
      "Offline when the phone has no connection.", "Help/Chat head"),
    ...HP,
  },
  argTypes: { status: { name: "Status", control: "text" }, offline: { name: "Offline", control: "boolean" } },
  args: { status: "Online · replies instantly", offline: false },
  render: ({ status, offline }) => html`<${ChatHead} online=${!offline} status=${status} />`,
};

export const Online = { name: "Online" };
export const Offline = { name: "Offline", args: { status: "Offline · waiting for a connection", offline: true } };
