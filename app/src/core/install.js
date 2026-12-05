/* Installing the app. Chrome on Android decides for itself whether to show its install popup, and often does not, so the app asks for it: it
   keeps the key Chrome hands out ("beforeinstallprompt"), and the Home's "Who is playing?" sheet has an Install button under the two players
   (ui/install-block.js) that opens Chrome's real install dialog. Where there is no key (an iPhone, Chrome holding it back, a link opened
   inside another app) the same button shows how to do it by hand. Nothing shows in the installed app.

     install.available        a phone in a browser: the sheet offers to install
     install.installed        running from the home screen, or just installed
     install.how             which instructions fit: "prompt" (Chrome gave the key), "android", "ios", "webview" or "other"
     install.prompt()         open Chrome's install dialog; says "accepted", "dismissed" or "unavailable"
     install.subscribe(fn)    hears every change (the key arriving, the app getting installed) */
import { isIOS, isAndroid, installed as inApp } from "./platform.js";
import { createStore } from "./store.js";

const ua = navigator.userAgent;
const store = createStore(), emit = store.emit;
let key = null, done = inApp;
const phone = matchMedia("(hover: none) and (pointer: coarse)").matches;

// keep the key: Chrome's own small bar is not wanted, the sheet shows the button instead
window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); key = e; emit(); });
window.addEventListener("appinstalled", () => { done = true; key = null; emit(); });

export const install = {
  get available() { return phone && !inApp; },
  get installed() { return done; },
  get how() {
    if (key) return "prompt";
    if (isIOS) return "ios";
    if (/; wv\)|FBAN|FBAV|Instagram|Line\//.test(ua)) return "webview";
    if (isAndroid) return "android";
    return "other";
  },
  async prompt() {
    if (!key) return "unavailable";
    const e = key; key = null; emit();   // Chrome lets a key be used once
    let outcome = "dismissed";
    try { await e.prompt(); outcome = (await e.userChoice).outcome; } catch (err) {}
    emit();
    return outcome;
  },
  subscribe: store.subscribe,
  get version() { return store.version; },
};
