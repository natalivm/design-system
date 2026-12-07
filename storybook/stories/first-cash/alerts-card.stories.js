import { html } from "../../../app/vendor/htm-preact.js";
import { AlertsCard } from "../../../app/src/screens/first-cash-ui.js";
import { docs } from "../figma.js";

export default {
  title: "First cash out/Alerts card",
  parameters: {
    ...docs(
      "Turn on alerts, on the Home under the onboarding's card while the player's notifications are off (they said no, or closed the " +
        "ask) and until the reward is paid: the bell (First cash out/Bell, ringing now and then), what it pays and a red dot. Pressed, " +
        "it asks again (First cash out/Notifications popup); once notifications are on, the cash flies from it to the bar and it goes.",
      ["First cash out/Alerts card", "First cash out/Bell", "First cash out/Reward chip"],
    ),
    stage: { w: 1074, h: 170 },
  },
  argTypes: { amount: { name: "Amount", control: "text" } },
  args: { amount: "+$0.50" },
  render: ({ amount }) => html`<${AlertsCard} amount=${amount} onOpen=${() => {}} />`,
};

export const Default = {};
