import { html } from "../../../app/vendor/htm-preact.js";
import { TroveStat } from "../../../app/src/ui/trove-stat.js";
import { docs } from "../figma.js";

export default {
  title: "Trove/Stat",
  parameters: {
    ...docs(
      "A figure of the Treasure Trove on a solid tile: its picture (Picture: the emerald, the pot of gold, the emerald pile), the number " +
        "(Value) and what it is (Label). Three on You won! (You collected, Your share, All players) and two on the Trove page under the " +
        "share, as wide as its row (Others collected, counting up while the share drops, and Your share as a percentage, to four decimals). " +
        "One component, so the popup and the page cannot drift apart (ui/trove-stat.js).",
      "Trove/Stat",
    ),
    screen: "tt fig",
    stage: { w: 495, h: 220 },
  },
  argTypes: {
    picture: { name: "Picture", control: "inline-radio", options: ["Emerald", "Pot", "Emeralds"] },
    value: { name: "Value", control: "text" },
    label: { name: "Label", control: "text" },
    w: { table: { disable: true } },
  },
  args: { picture: "Emerald", value: "3,080", label: "You collected", w: 268 },
  render: (a) => html`<dl class="tp-tiles" style="height:100%"><${TroveStat} ...${a} /></dl>`,
};

export const YouCollected = { name: "You collected" };
export const YourShare = { name: "Your share", args: { picture: "Pot", value: "0.0140%", label: "Your share" } };
export const AllPlayers = { name: "All players", args: { picture: "Emeralds", value: "22,000,000", label: "All players" } };
export const OthersCollected = { name: "Others collected (the page)", args: { picture: "Emeralds", value: "14,400,000", label: "Others collected", w: 495 } };
export const ShareOnPage = { name: "Your share (the page)", args: { picture: "Pot", value: "0.0087%", label: "Your share", w: 495 } };
