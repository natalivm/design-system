import { addons } from "storybook/manager-api";
import { create } from "storybook/theming";

addons.setConfig({
  theme: create({ base: "light", brandTitle: "BestPlay design system", brandUrl: "../", colorPrimary: "#053183", colorSecondary: "#1364ff",
    fontBase: '"Plus Jakarta Sans", system-ui, sans-serif', appBg: "#f5f4f4" }),
  sidebar: { showRoots: true },
});
