import { html } from "../../../app/vendor/htm-preact.js";
import { TopStrip } from "../../../app/src/screens/home-cards.js";
import { docs } from "../figma.js";

export default {
  title: "Home/Top strip",
  parameters: docs(
    "The top of the Home: the game coins, Converts to cash in with the time to the next conversion (a live countdown; each boost of " +
      "Home/Convert sooner takes an hour off it: its -1h flies to the time, which lights up in Convert sooner's blues, flashes and runs " +
      "the hour down) and Cash out with the cash you have, on the green gradient. With nothing to cash out the button is blue/300.",
    "Home/Top strip",
  ),
  argTypes: {
    coins: { name: "Balance", control: "text" },
    cash: { name: "Cash amount", control: "text" },
    zero: { name: "Zero", control: "boolean" },
  },
  args: { coins: "5,900,378", cash: "$99.99", zero: false },
  render: ({ coins, cash, zero }) => html`<${TopStrip} coins=${coins} cash=${cash} zero=${zero} onCash=${() => {}} />`,
};

export const Default = {};
export const NothingToCashOut = { name: "Nothing to cash out", args: { coins: "0", cash: "$0.00", zero: true } };
