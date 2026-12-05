import { html } from "../../../app/vendor/htm-preact.js";
import { Pill } from "../../../app/src/screens/cashout-ui.js";
import { docs } from "../figma.js";

export default {
  title: "Cash out/Pill",
  parameters: {
    ...docs(
      "A small pill with an icon. The app has one: History, Glass, on the green AmountHero (shown here on it). Its Icon is a swap; the " +
        "app's is Icon/History.",
      "Pill",
    ),
    points: { w: 361 },
  },
  argTypes: {
    label: { name: "Label", control: "text" },
    style: { name: "Style", control: "inline-radio", options: ["Solid", "Glass"] },
  },
  args: { label: "History", style: "Glass" },
  render: ({ label, style }) => style === "Glass"
    ? html`<div class="co-hero co-hero-earned"><div class="co-hero-slot"><${Pill} label=${label} glass /></div></div>`
    : html`<div style="display:flex;justify-content:center"><${Pill} label=${label} /></div>`,
};

export const Glass = {};
export const Solid = { args: { style: "Solid" } };
