/* The debug dashboard: an "i" at the bottom left (above the Home tab, on every screen) opens a menu of things to make happen. What is in it depends on what is open:

     - "Suggested next", when a feature has one (the referral program's story)
     - the top screen's own groups (Home: the two players to Start from; Referral: a friend joins, a week passes...), shown only while that
       screen is on top
     - the App section, always: which build is running

   A screen puts its own actions in, and takes them out when it goes:

     debug.set("home", { title: "Start from", scope: ["/"], items: [{ label: "A friend joins", run: () => ..., pick: true }] })
     debug.remove("home")

   scope lists the route patterns the group is for (none: every screen).

     debug.suggest("Nobody has joined yet", "A friend joins", () => ...)     the "Suggested next" block, and a dot on the "i"

   An item's run() is called and the menu shuts, so what it did can be seen. */
import { html, useState, useEffect } from "../../vendor/htm-preact.js";
import { build } from "../build-info.js";

const groups = new Map(), subs = new Set();
let next = null, open = false;
const emit = () => subs.forEach((f) => f());

export const debug = {
  set(id, group) { groups.set(id, group); emit(); },
  remove(id) { if (groups.delete(id)) emit(); },
  suggest(text, label, run) { next = text ? { text, label, run } : null; emit(); },
  open(on = true) { open = on; document.getElementById("app").classList.toggle("dbg-open", on); emit(); },
  get isOpen() { return open; },
  subscribe(f) { subs.add(f); return () => subs.delete(f); },
};

function useDebug() {
  const [, tick] = useState(0);
  useEffect(() => debug.subscribe(() => tick((n) => n + 1)), []);
}

const icon = (cls, d) => html`<svg class=${cls} viewBox="0 0 24 24" aria-hidden="true"><path d=${d} /></svg>`;

// which build is running (the app updates itself, see core/update.js: there is nothing to press)
function AppSection() {
  return html`<section class="dbg-sec">
    <h2>App</h2>
    <p class="note">Build ${build.id}${build.date ? " · " + build.date : ""}</p>
  </section>`;
}

export function DebugLayer({ nav }) {
  useDebug();
  const [, route] = useState(0);
  useEffect(() => nav.subscribe(() => route((n) => n + 1)), []);
  useEffect(() => {
    const esc = (e) => { if (e.key === "Escape" && open) debug.open(false); };
    document.addEventListener("keydown", esc); return () => document.removeEventListener("keydown", esc);
  }, []);
  const pattern = nav.route && nav.route.pattern;
  const mine = [...groups.values()].filter((g) => !g.scope || g.scope.includes(pattern));
  const run = (fn) => () => { debug.open(false); setTimeout(fn, 60); };
  const section = (g) => html`<section class="dbg-sec"><h2>${g.title}</h2><div class="dbg-row">${g.items.map((it) => html`<button class=${"dbg-b" + (it.pick ? " pick" : "")} onClick=${run(it.run)}>${it.label}</button>`)}</div></section>`;
  return html`<${Fragment}>
    <button class=${"disc dbg-btn" + (next && next.label && !open ? " hint" : "")} aria-label="Debug menu" aria-expanded=${open} onClick=${() => debug.open(!open)}>${icon("i", "M12 11v6M12 7.2v.1")}${icon("x", "M6.5 6.5l11 11M17.5 6.5l-11 11")}</button>
    ${open && html`<div class="dbg-scrim" onClick=${() => debug.open(false)}></div>`}
    ${open && html`<div class="dbg-menu" tabindex="-1" role="dialog" aria-label="Debug menu" ref=${(el) => el && el.focus({ preventScroll: true })}>
      ${next && html`<div class="dbg-next"><small>Suggested next</small><p>${next.text}</p>${next.label && html`<button class="dbg-b pick" onClick=${run(next.run)}>${next.label}</button>`}</div>`}
      ${mine.map(section)}
      <${AppSection} />
    </div>`}
  </${Fragment}>`;
}

function Fragment({ children }) { return children; }
