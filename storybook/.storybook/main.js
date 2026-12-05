/* The BestPlay Storybook. It shows the app's own components, imported from app/src (nothing is copied or redrawn here), on the app's own
   stylesheets, with the rules for making the next ones (docs/). The app itself has no build step; only this does. */
const config = {
  framework: "@storybook/html-vite",
  stories: ["../docs/**/*.mdx", "../stories/**/*.stories.js"],
  addons: ["@storybook/addon-docs"],
  // the app's pictures, at the path its code asks for them (assets/...)
  staticDirs: [{ from: "../../app/assets", to: "/assets" }],
  core: { disableTelemetry: true },
  async viteFinal(cfg) {
    cfg.server = { ...cfg.server, fs: { ...(cfg.server && cfg.server.fs), allow: [".."] } };
    cfg.build = { ...cfg.build, assetsDir: "sb-assets" };   // its own bundles apart from the app's assets/
    return cfg;
  },
};
export default config;
