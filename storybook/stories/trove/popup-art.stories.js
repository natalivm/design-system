import { html } from "../../../app/vendor/htm-preact.js";
import { PopupArt } from "../../../app/src/screens/trove-popups.js";
import { docs } from "../figma.js";

const ART = { Barrel: "barrel", "Full barrel": "full", Fox: "fox", None: "none" };

export default {
  title: "Trove/Popup art",
  parameters: {
    ...docs(
      "The picture in a Treasure Trove popup, on its shadow: the barrel (Get More!), the full barrel (You're in!), the fox (Oh no!), or " +
        "none (Keep Going!, the forest alone).",
      "Trove/Popup art",
    ),
    screen: "tp",
    stage: { w: 480, h: 561, dim: true },
  },
  argTypes: { art: { name: "Art", control: "inline-radio", options: Object.keys(ART) } },
  args: { art: "Barrel" },
  render: ({ art }) => html`<${PopupArt} art=${ART[art]} />`,
};

export const Barrel = {};
export const FullBarrel = { name: "Full barrel", args: { art: "Full barrel" } };
export const Fox = { args: { art: "Fox" } };
