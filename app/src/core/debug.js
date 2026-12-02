/* The debug dashboard: an "i" at the top right opens a menu of things to make happen, the way the prototypes' own menu does.

   Screens and features put their actions in it, and take them out when they go:

     debug.set("referral", { title: "Referral", items: [{ label: "A friend joins", run: () => ... }, { label: "A week passes", run: () => ..., pick: true }] })
     debug.remove("referral")
     debug.suggest("Nobody has joined yet", "A friend joins", () => ...)    the "Suggested next" block on top, and a dot on the "i"

   An item's run() is called and the menu shuts, so what it did can be seen. The App section is always there. A prototype running in a frame has
   its own menu, so the "i" of the app steps aside while one is open (a route with ownDebug: true). */
import { html, render, useState, useEffect } from "../../vendor/htm-preact.js";
import { build } from "../registry.js";
import { updates } from "./update.js";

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

function AppSection() {
  const [status, setStatus] = useState("");
  const check = async () => { setStatus("Checking…"); setStatus(await updates.check()); };
  return html`<section class="dbg-sec">
    <h2>App</h2>
    <p class="note">Build ${build.id}${build.date ? " · " + build.date : ""}${status ? " — " + status : ""}</p>
    <div class="dbg-row">
      <button class="dbg-b" onClick=${check}>Check for updates</button>
      <button class="dbg-b" onClick=${() => location.reload()}>Reload</button>
    </div>
  </section>`;
}

export function DebugLayer({ nav }) {
  useDebug();
  const [, route] = useState(0);
  useEffect(() => nav.subscribe(() => route((n) => n + 1)), []);
  const hidden = !!(nav.route && nav.route.ownDebug);
  useEffect(() => { if (hidden && open) debug.open(false); }, [hidden]);
  useEffect(() => {
    const esc = (e) => { if (e.key === "Escape" && open) debug.open(false); };
    document.addEventListener("keydown", esc); return () => document.removeEventListener("keydown", esc);
  }, []);
  if (hidden) return null;
  const run = (fn) => () => { debug.open(false); setTimeout(fn, 60); };
  return html`<${Fragment}>
    <button class=${"disc dbg-btn" + (next && next.label && !open ? " hint" : "")} aria-label="Debug menu" aria-expanded=${open} onClick=${() => debug.open(!open)}>${icon("i", "M12 11v6M12 7.2v.1")}${icon("x", "M6.5 6.5l11 11M17.5 6.5l-11 11")}</button>
    ${open && html`<div class="dbg-scrim" onClick=${() => debug.open(false)}></div>`}
    ${open && html`<div class="dbg-menu" tabindex="-1" role="dialog" aria-label="Debug menu" ref=${(el) => el && el.focus({ preventScroll: true })}>
      ${next && html`<div class="dbg-next"><small>Suggested next</small><p>${next.text}</p>${next.label && html`<button class="dbg-b pick" onClick=${run(next.run)}>${next.label}</button>`}</div>`}
      ${[...groups.values()].map((g) => html`<section class="dbg-sec"><h2>${g.title}</h2><div class="dbg-row">${g.items.map((it) => html`<button class=${"dbg-b" + (it.pick ? " pick" : "")} onClick=${run(it.run)}>${it.label}</button>`)}</div></section>`)}
      <${AppSection} />
    </div>`}
  </${Fragment}>`;
}

function Fragment({ children }) { return children; }
