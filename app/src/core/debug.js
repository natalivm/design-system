/* The debug dashboard: an "i" at the bottom left (above the Home tab, on every screen) opens a menu of things to make happen. What is in it depends on what is open:

     - "Suggested next", when a feature has one (the referral program's story)
     - the top screen's own groups (Home: the two players to Start from; Referral: a friend joins, a week passes...), shown only while that
       screen is on top
     - Chinese and Japanese, always: the app in sample Chinese or Japanese, with the letters our fonts lack from the phone's own font or
       from paired fonts (core/lang-preview.js)
     - the App section, always: which build is running, and whether it was opened full screen (and if not, why)

   A screen puts its own actions in, and takes them out when it goes:

     debug.set("home", { title: "Start from", scope: ["/"], items: [{ label: "A friend joins", run: () => ..., pick: true }] })
     debug.remove("home")

   scope lists the route patterns the group is for (none: every screen).

     debug.suggest("Nobody has joined yet", "A friend joins", () => ..., "referral")   the "Suggested next" block, and a dot on the "i"

   The last argument says whose it is (the start of its groups' ids). An item's run() is called and the menu shuts, so what it did can be
   seen. debug.menu(pattern) is what the menu holds on a screen; the website's web-app page shows a flow's part of it beside the phone
   (core/embed.js). */
import { html, useEffect } from "../../vendor/htm-preact.js";
import { build } from "../build-info.js";
import { Fragment } from "../ui/kit.js";
import { installed, isIOS } from "./platform.js";
import { createStore, useStore } from "./store.js";
import { langPreview, PAIR_NAMES } from "./lang-preview.js";

const groups = new Map(), store = createStore(), emit = store.emit;
const shown = (g) => JSON.stringify([g.title, g.scope, g.items.map((it) => [it.label, !!it.pick])]);   // what the menu draws of a group
let next = null, open = false;

export const debug = {
  // a group set again with the same buttons, lit the same, keeps its new run()s and redraws nothing (a clock ticking under it re-sets it)
  set(id, group) { const was = groups.get(id); groups.set(id, group); if (!was || shown(was) !== shown(group)) emit(); },
  remove(id) { if (groups.delete(id)) emit(); },
  suggest(text, label, run, from) { next = text ? { text, label, run, from } : null; emit(); },
  /** what the menu holds on the screen of this route pattern: its groups, in the order they were first set, and "Suggested next" */
  menu(pattern) { return { groups: [...groups].filter(([, g]) => !g.scope || g.scope.includes(pattern)).map(([id, g]) => ({ id, ...g })), next }; },
  open(on = true) { open = on; document.getElementById("app").classList.toggle("dbg-open", on); emit(); },
  get isOpen() { return open; },
  subscribe: store.subscribe,
  get version() { return store.version; },
};

const icon = (cls, d) => html`<svg class=${cls} viewBox="0 0 24 24" aria-hidden="true"><path d=${d} /></svg>`;

// how the app was opened: from the home screen full screen, or not quite (and why), or in a browser tab. The installed app asks for full
// screen (manifest.webmanifest); a phone that shows it standalone has an install from before that, or opened it inside the website's app
function opened() {
  if (window.parent !== window) return null;   // in the website's frame: its page says what it is
  if (matchMedia("(display-mode: fullscreen)").matches) return "Opened full screen.";
  if (!installed) return "Opened in a browser tab. Installed from here, it opens full screen.";
  if (isIOS) return "Opened from the home screen. An iPhone keeps its status bar (see-through, over the app): this is as full screen as it gets.";
  return "Opened from the home screen, but not full screen: this install is from before the app went full screen, or the app opened " +
    "inside the website's app (BestPlay Flows). Remove BestPlay from the home screen (and BestPlay Flows, if it is there), then install " +
    "it again from natalivm.github.io/design-system/app/.";
}

// which build is running (the app updates itself, see core/update.js: there is nothing to press), and how it was opened
function AppSection() {
  const how = opened();
  return html`<section class="dbg-sec">
    <h2>App</h2>
    <p class="note">Build ${build.id}${build.date ? " · " + build.date : ""}</p>
    ${how && html`<p class="note">${how}</p>`}
  </section>`;
}

// on every screen: the app in sample Chinese or Japanese, with the letters our fonts lack from the phone or from paired fonts
// (core/lang-preview.js)
function LangSection({ run }) {
  useStore(langPreview);
  const { lang, paired } = langPreview;
  const b = (label, on, fn) => html`<button class=${"dbg-b" + (on ? " pick" : "")} onClick=${run(fn)}>${label}</button>`;
  return html`<section class="dbg-sec">
    <h2>Chinese and Japanese</h2>
    <p class="note">Our fonts have no Chinese or Japanese letters. This turns every word into sample Chinese or Japanese, about as long as a translation (not a translation); numbers, prices and pictures stay.</p>
    <div class="dbg-row">
      ${b("English", !lang, () => langPreview.set(null))}${b("中文 Chinese", lang === "zh", () => langPreview.set("zh"))}${b("日本語 Japanese", lang === "ja", () => langPreview.set("ja"))}
    </div>
    ${lang && html`<p class="note">The letters our fonts lack come from ${paired ? PAIR_NAMES[lang] : "the phone's own font, as today"}.${langPreview.failed ? " The paired fonts could not be loaded (no connection?): the phone's own font shows." : ""}</p>
    <div class="dbg-row">${b("Phone's own font", !paired, () => langPreview.pair(false))}${b("Paired fonts", paired, () => langPreview.pair(true))}</div>`}
  </section>`;
}

export function DebugLayer({ nav }) {
  useStore(debug);
  useStore(nav);
  useEffect(() => {
    const esc = (e) => { if (e.key === "Escape" && open) debug.open(false); };
    document.addEventListener("keydown", esc); return () => document.removeEventListener("keydown", esc);
  }, []);
  const mine = debug.menu(nav.route && nav.route.pattern).groups;
  const run = (fn) => () => { debug.open(false); setTimeout(fn, 60); };
  // a button does what its group says now: a group set again with the same buttons keeps its new run()s without drawing again
  const now = (id, i) => () => { const g = groups.get(id), it = g && g.items[i]; if (it && it.run) it.run(); };
  const section = (g) => html`<section class="dbg-sec"><h2>${g.title}</h2><div class="dbg-row">${g.items.map((it, i) => html`<button class=${"dbg-b" + (it.pick ? " pick" : "")} onClick=${run(now(g.id, i))}>${it.label}</button>`)}</div></section>`;
  return html`<${Fragment}>
    <button class=${"disc dbg-btn" + (next && next.label && !open ? " hint" : "")} aria-label="Debug menu" aria-expanded=${open} onClick=${() => debug.open(!open)}>${icon("i", "M12 11v6M12 7.2v.1")}${icon("x", "M6.5 6.5l11 11M17.5 6.5l-11 11")}</button>
    ${open && html`<div class="dbg-scrim" onClick=${() => debug.open(false)}></div>`}
    ${open && html`<div class="dbg-menu" tabindex="-1" role="dialog" aria-label="Debug menu" ref=${(el) => el && el.focus({ preventScroll: true })}>
      ${next && html`<div class="dbg-next"><small>Suggested next</small><p>${next.text}</p>${next.label && html`<button class="dbg-b pick" onClick=${run(next.run)}>${next.label}</button>`}</div>`}
      ${mine.map(section)}
      <${LangSection} run=${run} />
      <${AppSection} />
    </div>`}
  </${Fragment}>`;
}

