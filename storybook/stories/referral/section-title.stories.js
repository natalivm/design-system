import { html } from "../../../app/vendor/htm-preact.js";
import { SectionTitle } from "../../../app/src/screens/referral-ui.js";
import { docs } from "../figma.js";
import { page, layer, PAGE } from "./rf.js";

export default {
  title: "Referral/Section title",
  parameters: {
    ...docs("A title over a list: Friends (n) on My referrals, Your rewards on a friend's page and the welcome bonus.", "Referral/Section title"),
    ...PAGE,
  },
  argTypes: { title: { name: "Title", control: "text" } },
  args: { title: "Your rewards" },
  render: (a) => page(html`<${SectionTitle} ...${a} />`),
};

export const Default = {};
