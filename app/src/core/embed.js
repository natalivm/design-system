/* The app inside a page of the website: the web-app prototype (prototype/webapp.html, the Onboarding and Cash out entries of the
   Prototypes tab) frames it at ?flow=cashout&scenario=earned (or ?flow=onboarding&scenario=first). It starts there (the flow's start():
   core/onboarding.js, core/cashout.js), with no launch animation, no "who is playing" sheet, no debug button and no update checks. The page
   restarts it without a reload: postMessage({ type: "flow-start", scenario: "limit" }) starts one of the flow's scenarios (its "Start from").
   ?state=H3 instead opens one state of the flow (the flow's show()), and postMessage({ type: "flow-show", state: "H4" }) another: a way to
   screenshot or test a single state. Either way the app tells the page which state it is in as the player moves on ("flow-state").
   The page's Play (it is on the same site) uses window.flowPlay: start(scenario) restarts the app there, and next() says which control a
   player would tap now (the flow's story, from its screen module), which the page then taps with its finger marker (tools/src/kit.js).
   Not framed that way (no ?scenario= or ?state=), this is null and nothing here runs. */
const q = new URLSearchParams(location.search);
export const embed = q.get("state") || q.get("scenario")
  ? { flow: q.get("flow") || "onboarding", state: q.get("state"), scenario: q.get("scenario") } : null;

/** start the app at the scenario or state it was opened with, and keep the page told. flows: { id: { machine, setup, story } }, where
    machine has start(scenario), show(id), stateId() and subscribe(f), setup() makes the app the player that flow needs, on the Home
    (main.js), and story() makes a fresh "what to tap next" for a run (null: wait, "done": the end) */
export function startEmbed(flows) {
  const f = flows[embed.flow];
  if (!f) { console.warn(`the app has no flow "${embed.flow}"`); return; }
  document.body.classList.add("embed");
  // in a drawn phone the page puts the iPhone's status bar over the top (?top=54): the app keeps clear of it, as of a real one's
  const top = parseFloat(q.get("top"));
  if (top > 0) document.documentElement.style.setProperty("--safe-t", top + "px");
  let next = () => null;
  const show = (id) => { f.setup(); if (!f.machine.show(id)) console.warn(`flow "${embed.flow}" has no state "${id}" the app can show`); next = f.story(); };
  const start = (id) => {
    f.setup();
    try { f.machine.start(id); } catch (e) { console.warn(`flow "${embed.flow}" has no scenario "${id}"`); }
    next = f.story();
  };
  if (embed.scenario) start(embed.scenario); else show(embed.state);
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
    if (e.source !== parent || !e.data) return;
    if (e.data.type === "flow-show") { last = null; show(e.data.state); }
    if (e.data.type === "flow-start") { last = null; start(e.data.scenario); }
  });
  window.flowPlay = { start: (id) => { last = null; start(id); }, next: () => next() };
  parent.postMessage({ type: "flow-ready", flow: embed.flow }, "*");
}
