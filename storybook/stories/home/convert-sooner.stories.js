import { html } from "../../../app/vendor/htm-preact.js";
import { ConvertSooner } from "../../../app/src/screens/home-cards.js";
import { docs } from "../figma.js";

export default {
  title: "Home/Convert sooner",
  parameters: docs(
    "Under the top strip of a player of a week while a boost is left: how many boosts are left, and -1h with the video mark. Each one " +
      "plays a rewarded video, then takes an hour off Converts to cash in; with none left the strip goes (the Figma frames Home screen " +
      "- Convert sooner, and Home screen without it). The button waits while a video plays. When a boost lands, the count pops and " +
      "-1h flies up to the time on Home/Top strip, which flashes as it runs the hour down; the last boost folds the strip away.",
    "Home/Convert sooner",
  ),
  argTypes: {
    boosts: { name: "Boosts", control: "inline-radio", options: [2, 1], description: "Boosts left (the strip goes at none)" },
    busy: { name: "Video playing", control: "boolean", description: "A rewarded video is playing: -1h waits" },
  },
  args: { boosts: 2, busy: false },
  render: ({ boosts, busy }) => html`<${ConvertSooner} boosts=${boosts} busy=${busy} onBoost=${() => {}} />`,
};

export const Default = { name: "2 Boost left" };
export const OneLeft = { name: "1 Boost left", args: { boosts: 1 } };
