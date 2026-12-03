/* The app inside the website's state viewer: an iframe opened at ?flow=onboarding&state=H3. It starts at that state of the flow
   (core/onboarding.js show()), with no launch animation, no "who is playing" sheet, no debug button and no update checks, and tells the
   page which state it is in as the player moves on, so the viewer can follow. The page can also send it to another state without a reload:
   postMessage({ type: "flow-show", state: "H4" }). Not embedded (no ?state=), this is null and nothing here runs. */
const q = new URLSearchParams(location.search);
export const embed = q.get("state") ? { flow: q.get("flow") || "onboarding", state: q.get("state") } : null;

/** start the app at the state it was opened with, and keep the page told */
export function startEmbed(onboarding, player) {
  document.body.classList.add("embed");
  player.set("first");
  const to = (id) => { player.set("first"); if (!onboarding.show(id)) console.warn(`flow "${embed.flow}" has no state "${id}" the app can show`); };
  to(embed.state);
  let last = null;
  const tell = () => {
    const state = onboarding.stateId();
    if (state === last) return;
    last = state;
    parent.postMessage({ type: "flow-state", flow: embed.flow, state }, "*");   // nothing secret in it: which state the app is in
  };
  onboarding.subscribe(tell);
  tell();
  addEventListener("message", (e) => {
    if (e.source !== parent || !e.data || e.data.type !== "flow-show") return;
    last = null;
    to(e.data.state);
  });
  parent.postMessage({ type: "flow-ready", flow: embed.flow }, "*");
}
