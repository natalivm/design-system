/* The app inside the website's state viewer: an iframe opened at ?flow=onboarding&state=H3 (or ?flow=cashout&state=S1). It starts at that
   state of the flow (the flow's show(): core/onboarding.js, core/cashout.js), with no launch animation, no "who is playing" sheet, no debug
   button and no update checks, and tells the page which state it is in as the player moves on, so the viewer can follow. The page can also
   send it to another state without a reload: postMessage({ type: "flow-show", state: "H4" }). Not embedded (no ?state=), this is null and
   nothing here runs. */
const q = new URLSearchParams(location.search);
export const embed = q.get("state") ? { flow: q.get("flow") || "onboarding", state: q.get("state") } : null;

/** start the app at the state it was opened with, and keep the page told. flows: { id: { machine, setup } }, where machine has show(id),
    stateId() and subscribe(f), and setup() makes the app the player that flow needs (main.js) */
export function startEmbed(flows) {
  const f = flows[embed.flow];
  if (!f) { console.warn(`the app has no flow "${embed.flow}"`); return; }
  document.body.classList.add("embed");
  const to = (id) => { f.setup(); if (!f.machine.show(id)) console.warn(`flow "${embed.flow}" has no state "${id}" the app can show`); };
  to(embed.state);
  let last = null;
  const tell = () => {
    const state = f.machine.stateId();
    if (state === last) return;
    last = state;
    parent.postMessage({ type: "flow-state", flow: embed.flow, state }, "*");   // nothing secret in it: which state the app is in
  };
  f.machine.subscribe(tell);
  tell();
  addEventListener("message", (e) => {
    if (e.source !== parent || !e.data || e.data.type !== "flow-show") return;
    last = null;
    to(e.data.state);
  });
  parent.postMessage({ type: "flow-ready", flow: embed.flow }, "*");
}
