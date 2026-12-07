import { html, useRef, useLayoutEffect } from "../../../app/vendor/htm-preact.js";
import { toastLine } from "../../../app/src/ui/toast.js";
import { FLOW } from "../../../app/src/core/onboarding-flow.js";
import { docs } from "../figma.js";

// the app's own line (toastLine), shown where the app shows it: 104 points over the bottom of the screen
function Shown({ line }) {
  const at = useRef(null);
  useLayoutEffect(() => {
    const t = toastLine(line);
    at.current.replaceChildren(t);
    void t.offsetWidth;
    t.classList.add("show");
  }, [line]);
  return html`<div ref=${at} style="position:relative;height:210px"></div>`;
}

const sample = FLOW.cash.convert.toast.replace("{converted}", "12,450").replace("{cash}", "$0.46").replace("{left}", "$4.54");

export default {
  title: "Shared/Toast",
  parameters: {
    ...docs(
      "A short line at the foot of the screen, over everything, for two seconds: the first cash out's coins that became cash (the " +
        "flow's cash.convert, what is left to $10 in it), and Coming next for a button whose screen is not built yet. White on navy/700, " +
        "Jakarta/Bold/42 (the 393-pt subheadline), as wide as its words, two lines at most of the screen's width.",
      "Toast",
    ),
    points: { w: 393 },
  },
  argTypes: { line: { name: "Line", control: "text" } },
  args: { line: sample },
  render: ({ line }) => html`<${Shown} line=${line} />`,
};

export const CoinsToCash = { name: "Coins became cash" };
export const Ready = { name: "Coins became cash, $10 reached", args: { line: FLOW.cash.convert.ready.replace("{converted}", "17,500").replace("{cash}", "$0.65") } };
export const ComingNext = { name: "Coming next", args: { line: "Events: coming next" } };
