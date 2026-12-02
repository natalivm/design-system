/* Keeping the app current. A deploy changes sw.js (it carries a hash of every file), so the phone installs the new worker, which takes over
   at once. The pages come from the network first, so the new files are what loads; this file only decides WHEN to pick them up:

     - it asks for an update every time the app comes back to the front, not only at launch
     - when a new worker takes over while the app is open, the app reloads itself on the next screen that is not a prototype, so a
       prototype that is being watched is never pulled away
     - every prototype is downloaded in the background, so all of them work offline (a new one appears here as soon as it is in the list) */
import { prototypes } from "../registry.js";

let reg = null, pending = false, nav = null, hadController = !!(navigator.serviceWorker && navigator.serviceWorker.controller);

function reloadIfIdle() {
  if (!pending) return;
  const r = nav && nav.route;
  if (r && r.ownDebug) return;          // a prototype is open: wait until it is closed
  pending = false; location.reload();
}

export const updates = {
  // the debug menu's "Check for updates": says what it found
  async check() {
    if (!reg) return "No offline copy here (this browser has no service workers)";
    try { await reg.update(); } catch (e) { return "Could not reach the server"; }
    return reg.installing || reg.waiting ? "Updating…" : "You have the latest build";
  },
};

export function startUpdates(navigation) {
  nav = navigation;
  nav.subscribe(reloadIfIdle);
  if (!("serviceWorker" in navigator)) return;
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (!hadController) { hadController = true; return; }   // the first install taking control is not an update
    pending = true; reloadIfIdle();
  });
  addEventListener("load", async () => {
    try { reg = await navigator.serviceWorker.register("sw.js"); } catch (e) { return; }
    document.addEventListener("visibilitychange", () => { if (!document.hidden) reg.update().catch(() => {}); });
    reg.update().catch(() => {});
    const conn = navigator.connection;
    if (conn && conn.saveData) return;                       // data saver: only what is opened is kept
    const w = await navigator.serviceWorker.ready;
    setTimeout(() => { if (w.active) w.active.postMessage("warm"); }, 3000);
  });
}

export const count = prototypes.length;
