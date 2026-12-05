/* The app inside a page of the website: the web-app page (prototype/webapp.html, the Onboarding, Cash out and Referral entries of the
   Prototypes tab) frames it at ?flow=cashout&scenario=earned (or ?flow=onboarding&scenario=first, ?flow=referral&scenario=invite). It starts
   there (the flow's start(): core/onboarding.js, core/cashout.js, main.js for the referral), with no launch animation, no "who is playing"
   sheet, no debug button and no update checks. The page restarts it without a reload: postMessage({ type: "flow-start", scenario: "limit" })
   starts one of the flow's scenarios (its "Start from"). ?state=H3 instead opens one state of the flow (the flow's show()), and
   postMessage({ type: "flow-show", state: "H4" }) another: a way to screenshot or test a single state. Either way the app tells the page
   where it is as the player moves on ("flow-state"): the flow's state, whether a page with a Back of its own is on top (back: the page's
   phone player then hides its own Back), and, for a flow with more buttons beside the phone (the referral's "make it happen" and codes),
   the line for "Suggested next" and the button it lights (hint).
   The page's Play (it is on the same site) uses window.flowPlay: start(scenario) restarts the app there, and next() says which control a
   player would tap now (the flow's story, from its screen module), which the page then taps with its finger marker (tools/src/kit.js).
   act(id) and code(c) are the panel's other buttons: make something happen, put a code in the box.
   Not framed that way (no ?scenario= or ?state=), this is null and nothing here runs. */
const q = new URLSearchParams(location.search);
export const embed = q.get("state") || q.get("scenario")
  ? { flow: q.get("flow") || "onboarding", state: q.get("state"), scenario: q.get("scenario") } : null;

/** start the app at the scenario or state it was opened with, and keep the page told. flows: { id: { machine, setup, story, panel } }, where
    machine has start(scenario), show(id), stateId() and subscribe(f), setup() makes the app the player that flow needs, on the Home
    (main.js), story() makes a fresh "what to tap next" for a run (null: wait, "done": the end), and panel (optional) has act(id), code(c)
    and hint() ({ text, pick, label } or null). nav is the app's navigation (core/nav.js). */
export function startEmbed(flows, nav) {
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
    const msg = { type: "flow-state", flow: embed.flow, state: f.machine.stateId(), back: nav.depth > 1, hint: f.panel ? f.panel.hint() : null };
    const key = JSON.stringify(msg);
    if (key === last) return;
    last = key;
    parent.postMessage(msg, "*");   // nothing secret in it: where the app is
  };
  f.machine.subscribe(tell);
  nav.subscribe(tell);
  tell();
  addEventListener("message", (e) => {
    if (e.source !== parent || !e.data) return;
    if (e.data.type === "flow-show") { last = null; show(e.data.state); tell(); }
    if (e.data.type === "flow-start") { last = null; start(e.data.scenario); tell(); }
  });
  const panel = f.panel || { act() {}, code() {} };
  window.flowPlay = {
    start: (id) => { last = null; start(id); tell(); },
    next: () => next(),
    act: (id) => panel.act(id),
    code: (c) => panel.code(c),
  };
  parent.postMessage({ type: "flow-ready", flow: embed.flow }, "*");
}
