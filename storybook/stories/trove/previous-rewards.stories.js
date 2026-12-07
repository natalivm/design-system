import { html } from "../../../app/vendor/htm-preact.js";
import { TroveRewards } from "../../../app/src/screens/trove.js";
import { docs } from "../figma.js";

const nav = { go() {}, back() {}, replace() {} };

export default {
  title: "Trove/Previous rewards",
  parameters: {
    ...docs(
      "The winners of the event that ended, from See previous rewards on the Treasure Trove (Figma frame \"Trove 14 · Previous " +
        "rewards\", built from these instances): the header with no timer, the Event Ended pill (Trove/Qualification, Status = Ended) " +
        "and at its foot the player's share and prize (Trove/Info, Show = Result; the emerald bar when they did not qualify), " +
        "Congratulations, winners! and the " +
        "winners as Leaderboard rows with Medal off, the prize as the Score; the player's own row is pinned at the foot when they won.",
      ["Trove/Header", "Trove/Info", "Trove/Qualification", "Trove/Section title", "Leaderboard/Row"],
    ),
    frame: "screen",
    ratio: 2400 / 1080,
  },
  render: () => html`<${TroveRewards} nav=${nav} />`,
};

export const Default = {};
