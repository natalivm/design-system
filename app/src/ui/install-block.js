/* The Install button, for under the two players in the Home's start sheet. With Chrome's key (core/install.js) a press opens Chrome's install
   dialog; without it a press shows the steps for this phone, with the one thing that most often gets in the way on Android: the website's
   older app ("BestPlay Flows", "BestPlay Prototypes" before), whose address covers this one. It shows nothing in the installed app or on a computer. */
import { html, useState } from "../../vendor/htm-preact.js";
import { install } from "../core/install.js";
import { useStore } from "../core/store.js";
import { press } from "./kit.js";

const STEPS = {
  android: ["Tap the ⋮ menu at the top right of Chrome", "Tap Install app (or Add to Home screen)", "Tap Install"],
  ios: ["Tap the Share button, the square with the arrow", "Scroll down and tap Add to Home Screen", "Tap Add"],
};
const DOWN = html`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11m0 0l-4.5-4.5M12 15l4.5-4.5M5 19.5h14" /></svg>`;

export function InstallBlock() {
  const [steps, setSteps] = useState(false), [copied, setCopied] = useState(false);
  useStore(install);
  if (!install.available) return null;
  if (install.installed) return html`<p class="inst-done">BestPlay is installed. Open it from your home screen: that is the full-screen app.</p>`;

  const how = install.how;
  const go = async () => { if (how === "prompt") await install.prompt(); else setSteps((v) => !v); };
  const copy = async () => { try { await navigator.clipboard.writeText(location.href.split("#")[0]); setCopied(true); } catch (e) {} };
  return html`<div class="install">
    <button class="inst-btn" aria-expanded=${how === "prompt" ? null : steps} onClick=${press(go)}>
      <span class="ic">${DOWN}</span>
      <span class="tx"><b>Install the app</b><span class="d">Full screen, like a real app, and it keeps itself up to date.</span></span>
    </button>
    ${steps && how !== "prompt" && html`<div class="how">
      ${STEPS[how] && html`<ol class="steps">${STEPS[how].map((s) => html`<li key=${s}>${s}</li>`)}</ol>`}
      ${how === "android" && html`<p class="warn">No Install app in the menu? If the older “BestPlay Flows” or “BestPlay Prototypes” app is on this phone, remove it first (hold its icon, then Uninstall), then open this page again.</p>`}
      ${how === "ios" && html`<p class="warn">Not in Safari? Open this page in Safari first: only it can add the app to the home screen.</p>`}
      ${how === "webview" && html`<p class="warn">This page is open inside another app. Open it in Chrome (or Safari) and install from there.</p><button class="inst-copy" onClick=${press(copy)}>${copied ? "Link copied" : "Copy the link"}</button>`}
      ${how === "other" && html`<p class="warn">Use the install icon in the address bar, or the browser menu, then Install.</p>`}
    </div>`}
  </div>`;
}
